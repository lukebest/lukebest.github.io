import { useUtcClock } from "../hooks/useUtcClock";

export function HeaderBar() {
  const clock = useUtcClock();

  return (
    <header className="topbar">
      <div className="hazard-tape" aria-hidden="true" />
      <div className="topbar-row">
        <a className="brand" href="#optic">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-id">SYS / lukebest</span>
        </a>
        <p className="topbar-title">digital twin host</p>
        <p className="chassis-no">
          chassis <span>07</span>
        </p>
        <p className="clock">
          <span className="sr-only">UTC clock</span>
          {clock}
        </p>
        <p className="carrier" title="The neural link is not commissioned">
          <span className="bars" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          NO CARRIER
        </p>
        <a className="top-jump" href="#neural-line">
          NEURAL LINK · STANDBY
        </a>
      </div>
    </header>
  );
}
