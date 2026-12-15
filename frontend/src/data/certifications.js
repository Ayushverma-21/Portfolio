/**
 * Technical certifications and learning achievements.
 *
 * Add verified certificates as individual entries. Unique `id`; supported
 * optional fields include organizationLogo, description, startDate, endDate,
 * dateRange, issueDate, credentialId, certificateNumber, credentialType,
 * supportingOrganization, verificationUrl, certificateImage, certificatePdf,
 * organization, skills, and title. Certificate files belong in
 * `public/certificates/certifications/`; reference them as
 * `/certificates/certifications/filename.ext`.
 */
export const CERTIFICATIONS = [
  {
    id: 'eduskills-tech-camp-google-ai-ml',
    title: 'EduSkills TECH CAMP on Google AI-ML',
    organization: 'EduSkills',
    supportingOrganization: 'India Edu Program, Google for Developers',
    credentialType: 'Certificate of Participation',
    description: 'Successfully completed a three-day EduSkills Tech Camp on Google AI-ML.',
    dateRange: '12–14 December 2024',
    certificateNumber: '12121412241625',
    certificateImage: '/certificates/certifications/eduskills-google-ai-ml.png',
    certificatePdf: '/certificates/certifications/eduskills-google-ai-ml.pdf',
  },
  {
    id: 'java-full-stack-developer-virtual-internship',
    title: 'Java Full Stack Developer Virtual Internship',
    organization: 'EduSkills Academy',
    supportingOrganization: 'AICTE · Ministry of Education · National Internship Portal',
    credentialType: 'Certificate of Virtual Internship',
    description:
      'Successfully completed the 10-week Java Full Stack Developer Virtual Internship during January–March 2026, earning an O (Outstanding) grade.',
    dateRange: 'January–March 2026',
    credentialId: '4251a96f359b7cbdcb93',
    certificateImage: '/certificates/certifications/java-full-stack-virtual-internship.png',
    certificatePdf: '/certificates/certifications/java-full-stack-virtual-internship.pdf',
  },
  {
    id: 'infosys-foundation-finishing-school-certificate-course-ai',
    title: 'Certificate Course on Artificial Intelligence',
    organization: 'Infosys Foundation',
    supportingOrganization: 'ICT Academy',
    credentialType: 'Certificate of Recognition',
    description:
      'Successfully completed the Certificate Course on Artificial Intelligence with Grade B under the Infosys Foundation Finishing School for Employability Program, held from 11 November 2025 at Axis Institute of Technology and Management, Kanpur, Uttar Pradesh.',
    issueDate: '28 November 2025',
    certificateNumber: 'G-2025-G4913-0058',
    certificateImage: '/certificates/certifications/infosys-foundation-finishing-school-ai-certificate.png',
  },
];

export default CERTIFICATIONS;
