import { UserConfig } from '../types';

export class GitHubService {
  private token: string;
  private repo: string; // "user/repo"

  constructor(config: UserConfig) {
    this.token = config.githubToken;
    this.repo = config.githubRepo;
  }

  private get headers() {
    return {
      'Authorization': `token ${this.token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    };
  }

  async testConnection(): Promise<boolean> {
    if (!this.token || !this.repo) return false;
    try {
      const response = await fetch(`https://api.github.com/repos/${this.repo}`, {
        headers: this.headers,
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async ensureFile(path: string, content: string, message: string): Promise<void> {
    try {
      const { sha } = await this.getFileInfo(path);
      await fetch(`https://api.github.com/repos/${this.repo}/contents/${path}`, {
        method: 'PUT',
        headers: this.headers,
        body: JSON.stringify({
          message,
          content: btoa(unescape(encodeURIComponent(content))),
          sha,
        }),
      });
    } catch (e: any) {
      if (e.status === 404) {
        await fetch(`https://api.github.com/repos/${this.repo}/contents/${path}`, {
          method: 'PUT',
          headers: this.headers,
          body: JSON.stringify({
            message,
            content: btoa(unescape(encodeURIComponent(content))),
          }),
        });
      } else {
        throw e;
      }
    }
  }

  async getFileInfo(path: string): Promise<{ sha: string; content: string }> {
    const response = await fetch(`https://api.github.com/repos/${this.repo}/contents/${path}`, {
      headers: this.headers,
    });
    
    if (!response.ok) {
        const error = new Error(`File not found: ${path}`);
        (error as any).status = response.status;
        throw error;
    }

    const data = await response.json();
    return {
      sha: data.sha,
      content: decodeURIComponent(escape(atob(data.content))),
    };
  }
}
