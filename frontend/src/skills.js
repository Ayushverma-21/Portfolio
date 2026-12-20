import iamIcon from './assets/skills/aws-iam.svg?inline';
import ec2Icon from './assets/skills/aws-ec2.svg?inline';
import vpcIcon from './assets/skills/aws-vpc.svg?inline';
import rdsIcon from './assets/skills/aws-rds.svg?inline';

/** Technical skills displayed in the portfolio's Skills section. */
export const SKILL_CATEGORIES = [
  {
    id: 'programming-languages',
    title: 'Programming Languages',
    type: 'icons',
    technologies: [
      { name: 'Go (Golang)', icon: 'go' },
      { name: 'Java', icon: 'java' },
      { name: 'Python', icon: 'python' },
      { name: 'C', icon: 'c' },
    ],
  },
  {
    id: 'frontend-technologies',
    title: 'Frontend Technologies',
    type: 'icons',
    technologies: [
      { name: 'React.js', icon: 'react' },
      { name: 'Redux', icon: 'redux' },
      { name: 'Bootstrap', icon: 'bootstrap' },
      { name: 'Tailwind CSS', icon: 'tailwindcss' },
      { name: 'HTML', icon: 'html5' },
      { name: 'CSS3', icon: 'css3' },
      { name: 'JavaScript', icon: 'javascript' },
    ],
  },
  {
    id: 'backend-technologies',
    title: 'Backend Technologies',
    type: 'icons',
    technologies: [
      { name: 'Spring Framework', icon: 'spring' },
      { name: 'Spring Boot', icon: 'springboot' },
      { name: 'Hibernate', icon: 'hibernate' },
      { name: 'Go (Golang)', icon: 'go' },
      { name: 'FastAPI', icon: 'fastapi' },
    ],
  },
  {
    id: 'databases-caching',
    title: 'Databases & Caching',
    type: 'icons',
    technologies: [
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'MySQL', icon: 'mysql' },
      { name: 'Redis', icon: 'redis' },
    ],
  },
  {
    id: 'operating-systems-scripting',
    title: 'Operating Systems & Scripting',
    type: 'icons',
    technologies: [
      { name: 'Linux', icon: 'linux' },
      { name: 'Bash Scripting', icon: 'bash' },
    ],
  },
  {
    id: 'server-development-tools',
    title: 'Server & Development Tools',
    type: 'icons',
    technologies: [
      { name: 'Apache Tomcat', icon: 'tomcat' },
      { name: 'Git', icon: 'git' },
      { name: 'Docker', icon: 'docker' },
    ],
  },
  {
    id: 'aws-cloud',
    title: 'AWS Cloud',
    type: 'badges',
    technologies: [
      { name: 'IAM', icon: iamIcon },
      { name: 'EC2', icon: ec2Icon },
      { name: 'VPC', icon: vpcIcon },
      { name: 'RDS', icon: rdsIcon },
    ],
  },
  {
    id: 'technologies-concepts',
    title: 'Technologies & Concepts',
    type: 'badges',
    wide: true,
    technologies: [
      'REST API',
      'JDBC',
      'JPA',
      'Hibernate',
      'Spring Security',
      'JWT',
      'CRUD Operations',
      'Microservices',
      'API Development',
    ].map((name) => ({ name })),
  },
];
