import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { Octokit } from "octokit";
import { repoStatsSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // --- Auth Routes ---

  app.get(api.auth.login.path, (req, res) => {
    const clientId = process.env.CLIENT_ID;
    if (!clientId) {
      return res.status(500).send("CLIENT_ID not configured");
    }
    const redirectUri = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=user,repo`;
    res.redirect(redirectUri);
  });

  app.get(api.auth.callback.path, async (req, res) => {
    const code = req.query.code as string;
    if (!code) {
      return res.status(400).send("No code provided");
    }

    try {
      // Exchange code for token
      const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          client_id: process.env.CLIENT_ID,
          client_secret: process.env.CLIENT_SECRET,
          code,
        }),
      });

      const tokenData = await tokenResponse.json();
      if (tokenData.error) {
        throw new Error(tokenData.error_description);
      }

      const accessToken = tokenData.access_token;

      // Fetch user profile
      const octokit = new Octokit({ auth: accessToken });
      const { data: githubUser } = await octokit.rest.users.getAuthenticated();

      // Upsert user
      let user = await storage.getUserByGithubId(githubUser.id);
      if (!user) {
        user = await storage.createUser({
          githubId: githubUser.id,
          username: githubUser.login,
          avatarUrl: githubUser.avatar_url,
          accessToken: accessToken,
        });
      } else {
        user = await storage.updateUser(user.id, {
          username: githubUser.login,
          avatarUrl: githubUser.avatar_url,
          accessToken: accessToken,
        });
      }

      // Set session
      req.session.userId = user.id;
      res.redirect("/");
    } catch (error) {
      console.error("Auth error:", error);
      res.redirect("/?error=auth_failed");
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    res.json(user);
  });

  // --- Stats Routes ---

  app.get(api.stats.get.path, async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user || !user.accessToken) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const octokit = new Octokit({ auth: user.accessToken });

      // Fetch user repos (first 100 for now to avoid pagination hell in MVP)
      const { data: repos } = await octokit.rest.repos.listForAuthenticatedUser({
        sort: "updated",
        per_page: 100,
        type: "owner", // Only stats for owned repos usually
      });

      const totalRepos = repos.length;
      const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
      const totalOpenIssues = repos.reduce((sum, repo) => sum + (repo.open_issues_count || 0), 0); // Note: this includes PRs in GitHub API
      
      // Calculate Open PRs specifically (Issues API treats PRs as issues, so need to filter or fetch separate)
      // Searching is more efficient for "my open PRs" or "PRs in my repos".
      // Let's use search API to get accurate global count for the user's owned repos
      const { data: searchPRs } = await octokit.rest.search.issuesAndPullRequests({
        q: `user:${user.username} is:pr is:open archived:false`,
      });
      const totalOpenPRs = searchPRs.total_count;

      // Adjust Open Issues count (GitHub "open_issues_count" on repo includes PRs)
      // To get just issues, we might need a similar search or accept the combined count.
      // Search is better for accuracy:
      const { data: searchIssues } = await octokit.rest.search.issuesAndPullRequests({
        q: `user:${user.username} is:issue is:open archived:false`,
      });
      const realOpenIssues = searchIssues.total_count;

      // Recent Activity: Last 5 commits per repository (Limit to top 3 active repos for speed)
      // "Last 5 commits per repository" was requested.
      // We'll take the top 5 recently updated repos and fetch their commits.
      const topRepos = repos.slice(0, 5);
      const recentCommits = [];

      for (const repo of topRepos) {
        try {
          const { data: commits } = await octokit.rest.repos.listCommits({
            owner: user.username,
            repo: repo.name,
            per_page: 5,
          });

          for (const commit of commits) {
            recentCommits.push({
              repoName: repo.name,
              message: commit.commit.message,
              date: commit.commit.author?.date || new Date().toISOString(),
              url: commit.html_url,
            });
          }
        } catch (err) {
          // Ignore empty repos or errors
          console.error(`Failed to fetch commits for ${repo.name}`, err);
        }
      }

      // Sort combined commits by date if needed, or just grouping by repo is fine.
      // The schema expects a flat array. Let's return the flat array.
      
      const stats = {
        totalRepos,
        totalOpenIssues: realOpenIssues,
        totalOpenPRs: totalOpenPRs,
        totalStars,
        recentCommits,
      };

      res.json(stats);
    } catch (error: any) {
      console.error("GitHub API Error:", error);
      res.status(500).json({ message: "Failed to fetch stats from GitHub: " + error.message });
    }
  });

  return httpServer;
}
