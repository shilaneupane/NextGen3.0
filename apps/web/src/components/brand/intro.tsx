/** Runs before the first paint, so the opening is only seen once in a tab. */
const ONCE_PER_TAB = `try{if(sessionStorage.getItem('nextgen-intro'))document.documentElement.dataset.intro='seen';sessionStorage.setItem('nextgen-intro','1')}catch{document.documentElement.dataset.intro='seen'}`;

/** The short opening when somebody arrives. CSS alone takes it away, so it can never block the page. */
export function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: ONCE_PER_TAB }} />
      <div aria-hidden className="intro no-print">
        <p className="intro-name">
          NextGen
          <span>Cinema</span>
        </p>
        <i />
      </div>
    </>
  );
}
