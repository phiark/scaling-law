import React from "react";

function Footer() {
  return (
    <div className="space-y-1 p-2 text-center text-xs text-base-content/50">
      <p>
        © {new Date().getFullYear()}{" "}
        <a
          className="font-bold"
          href="https://github.com/phiark/scaling-law"
          target="_blank"
        >
          Scaling Law
        </a>
      </p>
      <p>
        <a
          className="font-medium underline"
          href="https://github.com/upscayl/upscayl"
          target="_blank"
        >
          Based on Upscayl
        </a>{" "}
        · original developers and contributors retained in credits
      </p>
    </div>
  );
}

export default Footer;
