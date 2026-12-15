import { useCallback, useRef, useState } from 'react';
import { DownloadIcon, EyeIcon, FileCheckIcon, FileTextIcon } from './Icons.jsx';
import { useOwnerDownload } from './OwnerDownloadProvider.jsx';
import ResumePreviewModal from './ResumePreviewModal.jsx';

export default function ResumeSection() {
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewButtonRef = useRef(null);
  const openOwnerDownload = useOwnerDownload();

  const openPreview = useCallback(() => setPreviewOpen(true), []);
  const closePreview = useCallback(() => setPreviewOpen(false), []);
  const downloadFromPreview = useCallback(() => {
    setPreviewOpen(false);
    openOwnerDownload(previewButtonRef.current);
  }, [openOwnerDownload]);
  return (
    <section
      id="resume"
      aria-labelledby="resume-title"
      className="border-t border-hairline bg-paper-alt px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center border border-hairline bg-paper text-burnt shadow-sm">
              <FileTextIcon size={20} />
            </span>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-muted">
              RÃ©sumÃ©
            </p>
          </div>
          <h2
            id="resume-title"
            className="mt-4 font-display text-4xl leading-[0.98] font-bold tracking-[-0.03em] sm:text-6xl"
          >
            Download my resume
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
            A closer look at my skills, education, and projects. Preview the PDF here, or download it to learn more.
          </p>

          <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-semibold tracking-[0.1em] uppercase text-ink-subtle">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1.5">
              <FileCheckIcon size={12} />
              PDF document
            </span>
          </div>

          <div className="mt-9 flex flex-nowrap items-center gap-2.5 sm:gap-3.5">
              <button
                ref={previewButtonRef}
                type="button"
                onClick={openPreview}
                aria-haspopup="dialog"
                aria-expanded={previewOpen}
                aria-label="Preview RÃ©sumÃ©"
                className="group inline-flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-burnt bg-burnt py-2 pr-1.5 pl-4 text-[11px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_14px_30px_rgba(184,51,19,0.32)] transition-colors duration-150 hover:border-burnt-deep hover:bg-burnt-deep hover:shadow-[0_18px_38px_rgba(184,51,19,0.38)] focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-2 focus-visible:ring-offset-paper-alt focus-visible:outline-none sm:flex-none sm:gap-3 sm:py-2.5 sm:pr-2.5 sm:pl-5 sm:text-xs xl:min-h-[52px] xl:gap-3.5 xl:pl-6 xl:text-sm xl:tracking-[0.14em]"
              >
                <span aria-hidden="true" className="sm:hidden">Preview</span>
                <span aria-hidden="true" className="hidden sm:inline">Preview RÃ©sumÃ©</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper text-burnt-deep transition-all duration-150 group-hover:scale-110 group-hover:bg-white xl:h-8 xl:w-8">
                  <EyeIcon size={16} />
                </span>
              </button>
              <button
                type="button"
                onClick={(event) => openOwnerDownload(event.currentTarget)}
                aria-label="Download rÃ©sumÃ© (owner password required)"
                className="group inline-flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-ink bg-transparent py-2 pr-1.5 pl-4 text-[11px] font-semibold tracking-[0.1em] text-ink uppercase transition-all duration-150 hover:bg-ink hover:text-paper motion-safe:hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-2 focus-visible:ring-offset-paper-alt focus-visible:outline-none sm:flex-none sm:gap-3 sm:py-2.5 sm:pr-2.5 sm:pl-5 sm:text-xs xl:min-h-[52px] xl:gap-3.5 xl:pl-6 xl:text-sm xl:tracking-[0.14em]"
              >
                <span aria-hidden="true" className="sm:hidden">Download</span>
                <span aria-hidden="true" className="hidden sm:inline">Download RÃ©sumÃ©</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-all duration-150 group-hover:bg-burnt group-hover:text-white motion-safe:group-hover:translate-y-0.5 xl:h-8 xl:w-8">
                  <DownloadIcon size={15} />
                </span>
              </button>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-muted sm:text-sm">
            Instant preview in your browser â€” no download needed.
          </p>
        </div>

      </div>

      <ResumePreviewModal open={previewOpen} onClose={closePreview} onOwnerDownload={downloadFromPreview} triggerRef={previewButtonRef} />
    </section>
  );
}
