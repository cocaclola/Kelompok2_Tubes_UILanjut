import projectsData from './projects.json';

export const PORTFOLIO_DATA = {
  team: {
    name: "Kelompok 2",
    tagline: "Tiga mahasiswa Sistem Informasi Telkom University Jakarta yang membangun antarmuka yang rapi dan mudah dipakai.",
    email: "kelompok2@example.com",
    socials: {
      LinkedIn: "https://linkedin.com/",
      GitHub: "https://github.com/",
      Instagram: "https://instagram.com/"
    }
  },
  members: [
    {
      id: "m1",
      name: "Rama Dwi Prasetya",
      nim: "102042300142",
      role: "Web & Full-Stack Developer",
      photo: "asset/PasFoto_Rama.png",
      photoFocus: "50% 20%",
      bio: "Mahasiswa aktif semester 7 Program Studi Sistem Informasi di Telkom University Kampus Jakarta. Saya memiliki rasa ingin tahu yang tinggi serta semangat belajar yang kuat terhadap perkembangan teknologi informasi. Dengan sikap disiplin, tanggung jawab, dan kemampuan komunikasi yang baik, saya mampu bekerja secara efektif, baik dalam tim maupun secara mandiri. Saya juga memiliki ketertarikan besar dalam pengembangan sistem berbasis web, analisis data, serta manajemen proyek teknologi informasi. Selain itu, saya berkomitmen untuk terus mengasah keterampilan teknis, memperluas wawasan, dan meningkatkan kemampuan berpikir kritis guna mempersiapkan diri menghadapi tantangan dunia kerja yang dinamis dan kompetitif di era digital.",
      education: "S1 Sistem Informasi (102042300142), Telkom University Kampus Jakarta",
      educationShort: "S1 Sistem Informasi · Telkom University Jakarta",
      links: {
        linkedin: "https://www.linkedin.com/in/ramadwiprstya/",
        github: "https://github.com/ramadwiprstya"
      },
      skills: {
        technical: [
          { name: "Laravel/PHP", level: 85 },
          { name: "MySQL", level: 85 },
          { name: "Full-Stack Dev", level: 88 },
          { name: "UI/UX Design", level: 80 }
        ],
        soft: [
          { name: "Problem Solving", level: 88 },
          { name: "Teamwork", level: 85 },
          { name: "Critical Thinking", level: 82 }
        ]
      },
      experience: [
        {
          type: "magang",
          period: "Jun-Agu 2026",
          role: "Full-Stack Developer Intern",
          institution: "PT Imeco Inter Saran",
          description: "Pengembangan website commercial property SBU Property and Infrastructure."
        },
        {
          type: "magang",
          period: "Feb-Mei 2022",
          role: "UI/UX Designer",
          institution: "PT Telkom DCS",
          description: "Merancang antarmuka web intuitif dan standarisasi komponen desain."
        }
      ]
    },
    {
      id: "m2",
      name: "Flora Syifa",
      nim: "102042300122",
      role: "System Analyst & Business Process Analyst",
      photo: "asset/PasFoto_Flora.jpg",
      photoFocus: "50% 20%",
      bio: "Sebagai mahasiswa Sistem Informasi, saya memiliki kemampuan analitis yang baik, cepat belajar, mudah beradaptasi, serta mampu bekerja secara terstruktur dan kolaboratif. Saya juga memiliki ketertarikan khusus pada bidang analisis sistem, pemodelan proses bisnis, dan perancangan solusi teknologi, yang berkembang melalui pengalaman mendampingi praktikum terkait Pemodelan Proses Bisnis serta Analisis dan Perancangan Sistem Informasi.",
      education: "S1 Sistem Informasi (102042300122), Telkom University Kampus Jakarta · IPK 3.8",
      educationShort: "S1 Sistem Informasi · Telkom University Jakarta",
      links: {
        linkedin: "https://linkedin.com/",
        github: "https://github.com/florasyifa9",
        instagram: "https://instagram.com/"
      },
      skills: {
        technical: [
          { name: "System Analysis", level: 90 },
          { name: "Business Process Modeling (BPMN)", level: 90 },
          { name: "Systems Design (Visual Paradigm)", level: 88 },
          { name: "Business Process Analysis & Development", level: 86 },
          { name: "Project Management (MS Project / Jira)", level: 85 },
          { name: "Data Analysis (Google Colab)", level: 84 },
          { name: "UI/UX & Collaboration (Figma / Miro)", level: 82 }
        ],
        soft: [
          { name: "Komunikasi", level: 88 },
          { name: "Kepemimpinan", level: 85 },
          { name: "Kerja Sama Tim", level: 90 },
          { name: "Manajemen Waktu", level: 86 },
          { name: "Visioner", level: 84 },
          { name: "Pemecahan Masalah", level: 88 }
        ]
      },
      experience: [
        {
          type: "magang",
          period: "Jun–Agu 2026",
          role: "Intern — Division Construction, Unit New Business Construction (NBC)",
          institution: "PT Telkom Akses",
          description: "Melakukan validasi dan verifikasi dokumen proyek konstruksi melalui sistem digital perusahaan, memeriksa kelengkapan data proyek, serta membantu pengolahan dan monitoring administrasi proyek."
        },
        {
          type: "kerja",
          period: "2026",
          role: "Asisten Praktikum Manajemen Proyek Sistem Informasi",
          institution: "Telkom University Jakarta",
          description: "Mendampingi asistensi tugas besar, membimbing penggunaan Microsoft Project untuk penyusunan timeline, resource, dan project schedule, serta melakukan evaluasi hasil kerja mahasiswa."
        },
        {
          type: "kerja",
          period: "2026",
          role: "Asisten Praktikum Rekayasa Proses Bisnis",
          institution: "Telkom University Jakarta",
          description: "Mendampingi mahasiswa dalam studi jurnal proses bisnis, analisis proses AS-IS, pengembangan solusi, serta penyusunan diagram proses TO-BE."
        },
        {
          type: "kerja",
          period: "2025–2026",
          role: "Asisten Praktikum Analisis Perancangan Sistem Informasi",
          institution: "Telkom University Jakarta",
          description: "Membimbing penggunaan Visual Paradigm untuk pembuatan use case diagram, activity diagram, class diagram, dan rancangan sistem, serta menilai laporan praktikum dan UTS."
        },
        {
          type: "kerja",
          period: "2025–2026",
          role: "Asisten Praktikum Pemodelan Proses Bisnis",
          institution: "Telkom University Jakarta",
          description: "Berkoordinasi dengan dosen pengampu, melakukan penilaian laporan praktikum dan UTS, serta membimbing pembuatan diagram BPMN dan pemodelan proses bisnis menggunakan Visual Paradigm."
        },
        {
          type: "kegiatan",
          period: "2025",
          role: "Anggota Divisi Sponsorship — INFORVATION 2025",
          institution: "Telkom University Jakarta",
          description: "Mencari dan menghubungi calon sponsor serta menjalin kerja sama dengan berbagai pihak sponsor untuk mendukung kebutuhan kegiatan INFORVATION 2025."
        },
        {
          type: "organisasi",
          period: "2023–Saat ini",
          role: "Anggota",
          institution: "Google Developer Groups On Campus (GDGoC)",
          description: "Menjadi anggota aktif dalam menghadiri berbagai acara, sesi berbagi, dan kegiatan teknologi yang diselenggarakan GDGoC."
        }
      ]
    },
    {
      id: "m3",
      name: "Alvian Yusuf Nawawi",
      nim: "102042300129",
      role: "Web Developer & Data Analyst",
      photo: "asset/PasFoto_Alvian.jpg",
      photoFocus: "50% 20%",
      bio: "Mahasiswa Sistem Informasi Telkom University yang semangat tinggi dalam pengembangan diri dan berfokus pada bidang teknologi informasi. Aktif berpartisipasi dalam berbagai kegiatan organisasi yang mendukung kemampuan kerja tim dan komunikasi. Memiliki ketertarikan kuat pada analisis data, pengembangan sistem berbasis website, serta perancangan dan pengembangan aplikasi yang dapat memberikan dampak positif bagi masyarakat. Saya selalu berusaha untuk belajar dan mengaplikasikan teknologi terbaru untuk meningkatkan kemampuan diri, serta siap untuk berkontribusi dalam proyek-proyek yang berkaitan dengan teknologi dan inovasi.",
      education: "S1 Sistem Informasi (102042300129), Telkom University Kampus Jakarta",
      educationShort: "S1 Sistem Informasi · Telkom University Jakarta",
      links: {
        linkedin: "https://linkedin.com/",
        github: "https://github.com/sickpytheprodigy",
        instagram: "https://instagram.com/"
      },
      skills: {
        technical: [
          { name: "Pengembangan Website (HTML, CSS, JS, PHP, Laravel)", level: 88 },
          { name: "Manajemen Basis Data (MySQL, SQL, phpMyAdmin)", level: 88 },
          { name: "Analisis Data & Dashboard (Python, Streamlit, Google Colab)", level: 86 },
          { name: "Pengembangan Perangkat Lunak & Git/GitHub", level: 84 },
          { name: "Analisis Bisnis & Manajemen Proyek", level: 84 },
          { name: "Desain UI/UX (Figma, Canva)", level: 82 }
        ],
        soft: [
          { name: "Berpikir Analitis", level: 88 },
          { name: "Pemecahan Masalah", level: 88 },
          { name: "Kolaborasi Tim", level: 86 },
          { name: "Komunikasi", level: 85 },
          { name: "Manajemen Waktu", level: 84 }
        ]
      },
      experience: [
        {
          type: "organisasi",
          period: "2020–2023",
          role: "Divisi Logistik",
          institution: "Kurir Amal",
          description: "Bertanggung jawab dalam pengelolaan distribusi barang dan koordinasi dengan pihak terkait untuk memastikan kelancaran pengiriman."
        },
        {
          type: "organisasi",
          period: "2020–2023",
          role: "Divisi Acara",
          institution: "Kurir Amal",
          description: "Berperan dalam merencanakan dan melaksanakan acara organisasi, termasuk pengelolaan anggaran, penyusunan jadwal, dan koordinasi dengan tim acara lainnya."
        }
      ]
    }
  ],
  projects: projectsData,
  certificates: [
    { memberId: "m1", title: "Kualifikasi II Rekayasa Perangkat Lunak", issuer: "BNSP (Badan Nasional Sertifikasi Profesi)", year: 2023, verifyUrl: "https://ramadwiprstya.vercel.app/" },
    { memberId: "m2", title: "Information Technology Specialist - Data Analytics", issuer: "Certiport", year: 2026, verifyUrl: "" },
    { memberId: "m2", title: "SAP - HR050", issuer: "SAP University Alliances", year: 2025, verifyUrl: "" },
    { memberId: "m2", title: "SAP01 SCM500", issuer: "SAP University Alliances", year: 2024, verifyUrl: "" },
    { memberId: "m2", title: "SAP01 Fundamental", issuer: "SAP University Alliances", year: 2023, verifyUrl: "" }
  ]
};

// pos: [colOffset, row (0=belakang,1=depan), rx, ry, rz, dyH]
export const BOX_CONFIGS = [
  { id: 'home', label: ['BERANDA', ''], color: 'o', tag: '01', pos: [0.00, 0, -6, -5, -2.0, 0.010], title: 'Beranda' },
  { id: 'about', label: ['TENTANG', 'KAMI'], color: 'w', tag: '02', pos: [-1.50, 1, -6, 7, -3.0, 0.010], title: 'Tentang' },
  { id: 'skills', label: ['KEAHLIAN', ''], color: 'o', tag: '03', pos: [-0.50, 1, -6, -5, 2.5, -0.010], title: 'Keahlian' },
  { id: 'exp', label: ['PENGA', 'LAMAN'], color: 'w', tag: '04', pos: [0.50, 1, -6, 5, -2.0, 0.015], title: 'Pengalaman' },
  { id: 'port', label: ['PROYEK', ''], color: 'o', tag: '05', pos: [1.50, 1, -6, -7, 3.5, -0.005], title: 'Portofolio', boxTitle: 'Proyek' },
  { id: 'contact', label: ['KONTAK', ''], color: 'w', tag: '06', pos: [-1.00, 0, -6, 7, 3.0, -0.015], title: 'Kontak' },
  { id: 'team', label: ['TIM', 'KAMI'], color: 'o', tag: '07', pos: [1.00, 0, -6, -7, -3.5, -0.010], title: 'Tim Kami' }
];

export const UNIQUE_TECH = [...new Set(PORTFOLIO_DATA.projects.flatMap(p => p.techStack))];
export const STATS = [
  [PORTFOLIO_DATA.projects.length, 'Proyek'],
  [PORTFOLIO_DATA.members.length, 'Anggota'],
  [UNIQUE_TECH.length, 'Teknologi']
];

export const getMember = (id) => PORTFOLIO_DATA.members.find(m => m.id === id);

export const placeholderImg = (text) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="150"><rect width="100%" height="100%" fill="#efe3c8"/><text x="120" y="75" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#1b1813">Gambar contoh: ${text}</text></svg>`
  );
