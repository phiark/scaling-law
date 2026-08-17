require("dotenv").config();
const { notarize } = require("@electron/notarize");

exports.default = async function notarizing(context) {
  const { electronPlatformName, appOutDir } = context;
  if (electronPlatformName !== "darwin") {
    return;
  }

  const credentials = {
    appleId: process.env.APPLEID,
    appleIdPassword: process.env.APPLEIDPASS,
    teamId: process.env.TEAMID,
  };
  if (Object.values(credentials).some((value) => !value)) {
    console.log(
      "Skipping notarization because Apple notarization credentials are not configured.",
    );
    return;
  }

  const appName = context.packager.appInfo.productFilename;

  return await notarize({
    appBundleId: "io.github.phiark.scalinglaw",
    appPath: `${appOutDir}/${appName}.app`,
    ...credentials,
  });
};
