(function (global) {
  'use strict';

  /**
   * Single structured source of truth for Faiz Alam's ATS-friendly CV.
   * Consumed by cv-generator.js for both PDF and DOCX generation.
   */
  global.FAIZ_CV_DATA = {
    fileBaseName: 'Faiz_Alam_Senior_Web_Developer_CV',
    header: {
      name: 'FAIZ ALAM',
      headline: 'Senior Web Developer \u2022 Full-Stack Development \u2022 AI-Assisted Development \u2022 Cloud & Security \u2022 DevOps',
      location: 'Kolkata, West Bengal, India',
      email: 'alam.faiz3@gmail.com',
      phone: '+91 9883221029',
      portfolio: 'https://faizalam.in',
      linkedin: 'https://www.linkedin.com/in/itsfaizalam/',
      github: 'https://github.com/itsfaizalam'
    },
    summary: [
      'Senior Web Developer with 7+ years of professional experience building custom WordPress themes and plugins, scalable websites, and high-converting WooCommerce and Shopify stores. Skilled in PHP, JavaScript, frontend development, third-party API integrations, technical SEO, and website performance optimization, with hands-on experience in cloud infrastructure, Linux, Docker, AWS, and DevOps practices. Also experienced in developing personal full-stack projects using modern web technologies, alongside AI-Assisted Development and AI vibe coding workflows for rapid prototyping and delivery.',
      'Currently pursuing an MCA from Chandigarh University.'
    ],
    skills: [
      {
        category: 'WordPress & CMS Development',
        items:
          'WordPress, Shopify, Custom Theme Development, Custom Plugin Development, Child Themes, WordPress Hooks, Actions and Filters, Custom Post Types, Custom Taxonomies, WordPress REST API, Website Migration, Website Maintenance, Performance Optimization, Elementor'
      },
      {
        category: 'Programming',
        items: 'HTML5, CSS3, JavaScript, PHP, Core PHP, Tailwind CSS, Bootstrap, jQuery, MySQL, Vite, React.js (Currently Learning)'
      },
      {
        category: 'E-commerce',
        items: 'WooCommerce, Shopify, OpenCart, Payment Gateway Integration, Checkout Customization, Product and Category Management'
      },
      {
        category: 'Backend and Databases',
        items: 'MySQL, MongoDB, Microsoft SQL Server, Supabase, Firebase, REST API Integration, Node.js and Express.js (Project Experience)'
      },
      {
        category: 'Cloud and DevOps',
        items: 'Ubuntu Linux, Docker, Docker Compose, Nginx, AWS, Google Cloud Platform, Cloudflare, Vercel, Ansible (Basic), Git and GitHub'
      },
      {
        category: 'AI-Assisted Development',
        items: 'ChatGPT, Claude, Google Antigravity, GitHub Copilot, Cursor, AI-assisted coding, debugging, refactoring and rapid prototyping'
      },
      {
        category: 'SEO and Analytics',
        items: 'Technical SEO, On-page SEO, Google Analytics'
      }
    ],
    experience: [
      {
        role: 'Web Developer | WordPress & Cloud Technologies',
        company: 'Idea Usher',
        badge: 'Primary Employer - Full-time',
        meta: 'Remote - Mohali, India | September 2019 - Present',
        bullets: [
          'Developed and maintained responsive WordPress websites using HTML, CSS, JavaScript, PHP, and jQuery.',
          'Designed custom WordPress themes, child themes, plugins, custom post types, taxonomies, and dynamic content workflows.',
          'Built and maintained WooCommerce and Shopify e-commerce platforms with payment gateway and third-party API integrations.',
          'Resolved plugin conflicts, database errors, and performance issues.',
          'Managed website migrations, hosting transitions, technical SEO, and performance optimization.',
          'Created and managed cloud instances on Google Cloud Platform and AWS, supporting application hosting and troubleshooting.'
        ]
      },
      {
        role: 'Web Developer | DevOps Engineer',
        company: 'Intellivon',
        badge: 'Concurrent Project Engagement',
        meta: 'Remote - Middletown, Delaware, United States | April 2025 - June 2026',
        note: 'Separately registered entity. Additional project engagement undertaken concurrently alongside ongoing primary full-time employment with Idea Usher.',
        bullets: [
          'Developed and maintained web pages and frontend interfaces using WordPress, HTML5, CSS3, JavaScript, Tailwind CSS, and Bootstrap.',
          'Contributed to AI-focused technology projects and web application development.',
          'Worked on application hosting, cloud infrastructure, and deployment-related tasks.'
        ]
      },
      {
        role: 'Space Management Analyst',
        company: 'SPAR International',
        meta: 'Riyadh, Saudi Arabia | April 2018 - May 2019',
        bullets: [
          'Maintained records of available retail spaces and supported efficient store space allocation.',
          'Designed planograms for supermarket, mid-size, and hypermarket branches for Al-Sadhan and SPAR International markets.'
        ]
      },
      {
        role: 'Freelance Web Developer (WordPress & Shopify)',
        company: 'Independent',
        meta: 'Remote | February 2016 - March 2018',
        bullets: [
          'Developed responsive business websites and e-commerce stores using WordPress, WooCommerce, and Shopify.',
          'Customized themes, plugins, and website functionality to meet client requirements.',
          'Integrated payment gateways and third-party services, resolved plugin conflicts, and provided ongoing technical maintenance.'
        ]
      },
      {
        role: 'Technical Support',
        company: 'Sparkware Travel',
        meta: 'March 2015 - January 2016',
        bullets: [
          'Provided technical support for client flight, train, and hotel booking platforms and assisted with website development and troubleshooting.'
        ]
      },
      {
        role: 'Technical Support',
        company: 'Maven Infotech',
        meta: 'February 2014 - January 2015',
        bullets: [
          'Resolved user-reported technical issues, assisted in preparing technical support documentation, and coordinated escalated issues with IT teams.'
        ]
      },
      {
        role: 'Hardware & Network Engineer',
        company: 'ACC Infotech',
        meta: 'July 2013 - January 2014',
        bullets: [
          'Troubleshot computer hardware and network connectivity issues, assembled desktop systems, and installed operating systems and software.'
        ]
      }
    ],
    portfolioWebsites: [
      {
        name: 'Idea Usher',
        url: 'https://ideausher.com',
        description: 'Set up and configured on a Google Cloud Platform (GCP) instance with Cloudflare.',
        tech: 'WordPress, Google Cloud Platform, Cloudflare'
      },
      {
        name: 'Intellivon',
        url: 'https://intellivon.com/',
        description: 'Set up and configured on a Google Cloud Platform (GCP) instance with Cloudflare.',
        tech: 'WordPress, Google Cloud Platform, Cloudflare'
      },
      {
        name: 'VeeLive NFTs',
        url: 'https://veelive.net/nfts/',
        description: 'Website built with WordPress.',
        tech: 'WordPress'
      },
      {
        name: 'Samrat Forgings',
        url: 'https://samratforgings.com/',
        description: 'Business website built with WordPress.',
        tech: 'WordPress'
      },
      {
        name: 'MVM2Go',
        url: 'https://mvm2go.com/',
        description: 'Website built with WordPress using a customized theme.',
        tech: 'WordPress, Customized Theme'
      },
      {
        name: 'PGI Hematology',
        url: 'https://pgihematology.com',
        description: 'Designed and developed a professional WordPress website for a healthcare organization.',
        tech: 'WordPress'
      },
      {
        name: 'YogTrack',
        url: 'https://yogtrack.com/',
        description: 'Website built with WordPress.',
        tech: 'WordPress'
      },
      {
        name: 'MyHormonz',
        url: 'https://myhormonz.com/',
        description: 'Website built with WordPress using a customized theme.',
        tech: 'WordPress, Customized Theme'
      },
      {
        name: 'OneHaven',
        url: 'https://onehaven.io/',
        description: 'Website built with WordPress using a customized theme.',
        tech: 'WordPress, Customized Theme'
      },
      {
        name: 'Kamelion',
        url: 'https://kamelion.co/',
        description: 'Website built with WordPress using a customized theme.',
        tech: 'WordPress, Customized Theme'
      },
      {
        name: 'PowerTech 4 Electricals',
        url: 'https://powertech4electricals.com/',
        description: 'Business website built with WordPress.',
        tech: 'WordPress'
      },
      {
        name: 'Shrisa Clothing',
        url: 'https://shrisa.in/',
        description: 'E-commerce clothing store built and customized with Shopify.',
        tech: 'Shopify'
      },
      {
        name: 'Shantam Filter',
        url: 'https://shantamfilter.com/',
        description: 'Business website built with WordPress.',
        tech: 'WordPress'
      }
    ],
    projects: [
      {
        title: 'MeraMann - Full-Stack Music Application (Personal Project)',
        description:
          'Personal full-stack music application built using React, TypeScript, Node.js, Express, and Supabase, focusing on backend APIs, database integration, music metadata management, and local music library synchronization.'
      },
      {
        title: 'Self-Hosted Infrastructure & Cloud DevOps (Personal / Project-Based Practical Experience)',
        description:
          'Personal lab and project-based experience administering Ubuntu Linux servers, deploying self-hosted applications with Docker and Docker Compose, configuring Nginx reverse proxy, Cloudflare Tunnel, DNS and SSL, and applying basic Ansible automation.'
      },
      {
        title: 'AI-Assisted Development (Workflow Experience)',
        description:
          'Practical use of ChatGPT, Claude, Google Antigravity, GitHub Copilot, and Cursor for coding assistance, debugging, refactoring, and rapid prototyping.'
      }
    ],
    education: [
      {
        degree: 'Master of Computer Applications (MCA) - Pursuing',
        institution: 'Chandigarh University Online | July 2026 - Present'
      },
      {
        degree: 'Bachelor of Computer Applications (BCA) - Specialization in Cloud and Security',
        institution: 'Amity University Online, West Bengal | July 2023 - July 2026'
      },
      {
        degree: 'Higher Secondary - Science (Physics, Chemistry and Mathematics)',
        institution: 'DBSDHS, Saran, Bihar | 2009 | 67%'
      },
      {
        degree: 'Madhyamik (Class 10)',
        institution: 'Bed Narayan High School, Saran, Bihar | 2007 | 54%'
      }
    ],
    certifications: [
      'Introduction to Cloud Computing - Simplilearn, April 2024',
      'JavaScript for Beginners - Simplilearn, February 2024',
      'Basic Mathematics - Amity Online, September 2023',
      'Advanced Excel - Amity Online, September 2023',
      'Aadhaar Enrolment Center Supervisor Certification - NSEIT, July 2017'
    ],
    languages: 'English - Upper Intermediate | Hindi - Upper Intermediate | Urdu - Elementary (Speaking)'
  };
})(typeof window !== 'undefined' ? window : globalThis);
