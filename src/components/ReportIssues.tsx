import './ReportIssues.css';

/**
 * Where players report problems with an encounter still in beta, as one sentence for its host's
 * paragraph: after the picker's blurb, or the setup panel's note under its description.
 */

const GITHUB_URL = 'https://github.com/scimgg/scimgg';

/** The issue form picker (`.github/ISSUE_TEMPLATE`). */
const NEW_ISSUE_URL = `${GITHUB_URL}/issues/new/choose`;

/** An invite straight to the server's #bug-reports channel. */
const BUG_REPORTS_URL = 'https://discord.gg/NDnxuScBsb';

/** A link inside a line of body copy, opened in a new tab without leaving a focus ring. */
function ReportLink({ href, children }: { readonly href: string; readonly children: string }) {
  return (
    <a
      className="report-issues-link"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={-1}
      onMouseDown={(event) => event.preventDefault()}
    >
      {children}
    </a>
  );
}

export function ReportIssues() {
  return (
    <>
      Report issues in <ReportLink href={BUG_REPORTS_URL}>#bug-reports</ReportLink> on the Scim.GG Discord, or open a{' '}
      <ReportLink href={NEW_ISSUE_URL}>GitHub issue</ReportLink>.
    </>
  );
}
