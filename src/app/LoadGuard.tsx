import { Component, type ReactNode } from 'react';

/**
 * Catches a game that failed to download (for example on patchy school Wi-Fi), so the app shows a kind message
 * with a way to try again instead of a blank page. Nothing is reported anywhere.
 */
export class LoadGuard extends Component<{ name: string; back: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="loading-game" role="alert">
        <p>{this.props.name} couldn’t open. Check the internet connection, then try again.</p>
        <p>
          <button type="button" className="btn btn-blue" onClick={() => window.location.reload()}>
            Try again
          </button>{' '}
          <a className="btn btn-plain" href={this.props.back}>
            Back
          </a>
        </p>
      </div>
    );
  }
}
