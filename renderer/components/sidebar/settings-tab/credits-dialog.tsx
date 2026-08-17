import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const CreditsDialog = () => (
  <Dialog>
    <DialogTrigger asChild>
      <button className="btn btn-primary">About & credits</button>
    </DialogTrigger>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>Scaling Law</DialogTitle>
        <DialogDescription>
          A local-first, extensible image-enhancement frontend for macOS.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 text-sm">
        <p>
          Scaling Law is based on Upscayl. The original application was created
          by Nayam Amarshe, TGS963, and the Upscayl contributors. Their work and
          contribution history remain credited under the original AGPL-3.0
          license.
        </p>
        <p>
          The bundled NCNN runtime and model files retain their upstream names
          and licenses. Full notices are maintained in THIRD_PARTY_NOTICES.md.
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            className="link"
            href="https://github.com/upscayl/upscayl"
            target="_blank"
          >
            Original Upscayl project
          </a>
          <a
            className="link"
            href="https://github.com/phiark/scaling-law/blob/main/THIRD_PARTY_NOTICES.md"
            target="_blank"
          >
            Third-party notices
          </a>
        </div>
      </div>
    </DialogContent>
  </Dialog>
);

export default CreditsDialog;
