import React from "react";

interface IProps {
  title: string;
  subtitle: string;
}

const WelcomeView = ({ title, subtitle }: IProps) => (
  <div className="welcomeCard">
    <div className="welcomeBadge">MailBag Workspace</div>
    <h1>{ title }</h1>
    { subtitle && <p>{ subtitle }</p> }
  </div>
);

export default WelcomeView;
