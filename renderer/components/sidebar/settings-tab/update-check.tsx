import { useState } from "react";
import { ELECTRON_COMMANDS } from "@common/electron-commands";

type UpdateResult = {
  available: boolean;
  version?: string;
  releaseName?: string;
};

const UpdateCheck = () => {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<UpdateResult | null>(null);
  const [message, setMessage] = useState("");

  const check = async () => {
    setChecking(true);
    setMessage("");
    try {
      setResult(
        (await window.electron.invoke(
          ELECTRON_COMMANDS.CHECK_FOR_UPDATES,
        )) as UpdateResult,
      );
    } catch (error) {
      setMessage(`Update check failed: ${String(error)}`);
    } finally {
      setChecking(false);
    }
  };

  const download = async () => {
    setMessage("Downloading the update from Scaling Law Releases…");
    try {
      await window.electron.invoke(ELECTRON_COMMANDS.DOWNLOAD_UPDATE);
      setMessage("Download complete. Follow the installation prompt.");
    } catch (error) {
      setMessage(`Update download failed: ${String(error)}`);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-sm font-medium">Updates</p>
      <p className="text-xs text-base-content/80">
        No network request runs automatically. Checks and downloads only occur
        when you request them, from phiark/scaling-law Releases.
      </p>
      <button className="btn btn-primary" disabled={checking} onClick={check}>
        {checking ? "Checking…" : "Check for updates"}
      </button>
      {result && !result.available && (
        <p className="text-xs">You are using the latest available version.</p>
      )}
      {result?.available && (
        <button className="btn btn-secondary" onClick={download}>
          Download version {result.version}
        </button>
      )}
      {message && <p className="text-xs text-base-content/80">{message}</p>}
    </div>
  );
};

export default UpdateCheck;
