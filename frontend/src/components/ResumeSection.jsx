import { RESUME_DOWNLOAD_NAME, RESUME_URL } from '../resumeApi.js';
import { DownloadIcon, FileCheckIcon, FileTextIcon } from './Icons.jsx';

export default function ResumeSection() {
  return (
    <section
      id="resume"
      aria-labelledby="resume-title"
      className="border-t border-hairline bg-paper-alt px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center border border-hairline bg-paper text-burnt shadow-sm">
              <FileTextIcon size={20} />
            </span>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-muted">
              Résumé
            </p>
          </div>
          <h2
            id="resume-title"
            className="mt-4 font-display text-4xl leading-[0.98] font-bold tracking-[-0.03em] sm:text-6xl"
          >
            Download my resume
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
            A closer look at my skills, education, and projects. Download the PDF to learn more.
          </p>

          <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-semibold tracking-[0.1em] uppercase text-ink-subtle">
            <span className="inline-flex items-center gap-1.5 border border-hairline bg-paper px-2.5 py-1.5">
              <FileCheckIcon size={12} />
              PDF document
            </span>
          </div>

          <div className="mt-8">
              <a
                href={RESUME_URL}
                download={RESUME_DOWNLOAD_NAME}
                className="group inline-flex items-center border border-ink bg-ink pl-5 text-xs font-semibold tracking-[0.14em] uppercase text-white shadow-sm transition hover:border-burnt hover:shadow-md"
              >
                <span className="pr-4">Download Resume</span>
                <span className="flex h-10 w-10 items-center justify-center bg-burnt text-white transition group-hover:bg-burnt-bright">
                  <DownloadIcon size={16} />
                </span>
              </a>
          </div>
        </div>

      </div>
    </section>
  );
}
