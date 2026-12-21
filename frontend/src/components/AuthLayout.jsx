import { useLocale } from "../locales/LocaleProvider.jsx";
import outer from "../assets/TopologyOuterOrbit.svg";
import inner from "../assets/TopologyInnerOrbit.svg";
import networkSwitch from "../assets/SwitchIcon.svg";
import router from "../assets/RouterIcon.svg";
import pc from "../assets/PcIcon.svg";
import accessPoint from "../assets/AccessPointIcon.svg";
import pulse from "../assets/SignalPulse.svg";
import patch from "../assets/PatchEditableNetworkRobot.svg";
import link from "../assets/LinkStatus.svg";

function PatchNetwork({ register }) {
  return (
    <div className="orbit-frame">
      <div className="orbit">
        <img src={outer} alt="" />
        <img src={inner} alt="" />
        <span className="bus" />
        <span className="uplink" />
        <img className="node router" src={register ? networkSwitch : router} alt="" />
        <img className="node pc" src={pc} alt="" />
        <img className="node wireless" src={accessPoint} alt="" />
        <img className="pulse-left" src={pulse} alt="" />
        <img className="pulse-right" src={pulse} alt="" />
        <img className="robot" src={patch} alt="Patch" />
      </div>
    </div>
  );
}

export default function AuthLayout({ children, register }) {
  const { text } = useLocale();
  return (
    <main className="auth">
      <aside>
        <div>
          <strong>NIMS</strong>
          <p>Network Infrastructure<br />Management System</p>
        </div>
        <PatchNetwork register={register} />
        <div className="brand-copy">
          <span><img src={link} alt="" />PATCH &nbsp;/&nbsp; {register ? "NEW CONNECTION" : "LINK READY"}</span>
          <h2>{register ? text.auth.join : text.auth.welcome}</h2>
          <p>{register ? text.auth.joinDescription : text.auth.description}</p>
        </div>
      </aside>
      <div className="form-area">{children}</div>
    </main>
  );
}
