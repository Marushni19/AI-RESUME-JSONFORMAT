const content = document.getElementById('resume-content');

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function addSection(parent, title, className = '') {
  const section = element('section', `resume-section ${className}`.trim());
  section.append(element('h2', 'section-title', title));
  parent.append(section);
  return section;
}

function renderHeader(data) {
  const header = element('header', 'resume-header');
  const identity = element('div', 'identity');
  identity.append(element('p', 'eyebrow', 'RESUME'));
  identity.append(element('h1', 'name', data.fullName));
  identity.append(element('p', 'professional-title', data.professionalTitle));
  const contact = element('div', 'contact-list');
  [[data.email, `mailto:${data.email}`], [data.phone, `tel:${data.phone}`], [data.location, null]].forEach(([label, href]) => {
    const item = href ? element('a', 'contact-item', label) : element('span', 'contact-item', label);
    if (href) item.href = href;
    contact.append(item);
  });
  identity.append(contact);
  header.append(identity);
  const photo = element('div', 'photo-placeholder');
  photo.setAttribute('role', 'img');
  photo.setAttribute('aria-label', 'Profile photo placeholder');
  if (data.photo) {
    const img = document.createElement('img');
    img.src = data.photo;
    img.alt = 'Profile photo';
    photo.append(img);
  } else {
    photo.append(element('span', '', 'MG'));
    photo.append(element('small', '', 'PHOTO'));
  }
  header.append(photo);
  return header;
}

function renderEducation(items) {
  const section = addSection(content, 'Education');
  const list = element('div', 'education-list');
  items.forEach(item => {
    const row = element('div', 'education-item');
    const main = element('div', 'education-main');
    main.append(element('h3', 'item-title', item.degree));
    main.append(element('p', 'item-subtitle', [item.department, item.college].filter(Boolean).join(' · ')));
    const meta = [item.batch, item.cgpa ? `CGPA ${item.cgpa}` : '', item.percentage].filter(Boolean).join('  |  ');
    row.append(main, element('p', 'item-meta', meta));
    list.append(row);
  });
  section.append(list);
}

function renderSkills(skills) {
  const section = addSection(content, 'Technical Skills', 'skills-section');
  const grid = element('div', 'skill-grid');
  Object.entries(skills).forEach(([label, values]) => {
    const group = element('div', 'skill-group');
    group.append(element('h3', 'skill-label', label));
    group.append(element('p', 'skill-values', values.join('  ·  ')));
    grid.append(group);
  });
  section.append(grid);
}

function renderProjects(items) {
  const section = addSection(content, 'Projects');
  const grid = element('div', 'project-grid');
  items.forEach(project => {
    const card = element('article', 'project-item');
    card.append(element('h3', 'item-title', project.name));
    card.append(element('p', 'body-copy', project.description));
    grid.append(card);
  });
  section.append(grid);
}

function renderInternship(item) {
  const section = addSection(content, 'Internship Experience');
  const intro = element('div', 'internship-heading');
  intro.append(element('h3', 'item-title', item.organization));
  intro.append(element('p', 'item-meta', item.duration));
  section.append(intro, element('p', 'item-subtitle', item.domain));
  const list = element('ul', 'compact-list internship-list');
  item.learningExperience.forEach(text => list.append(element('li', '', text)));
  section.append(list);
}

function renderListSection(title, items, parent = content) {
  const section = addSection(parent, title);
  const list = element('ul', 'inline-list');
  items.forEach(item => list.append(element('li', '', item)));
  section.append(list);
  return section;
}

function renderResume(data) {
  content.replaceChildren();
  content.append(renderHeader(data.personalInfo));
  renderEducation(data.education);
  renderSkills(data.technicalSkills);
  renderProjects(data.projects);
  renderInternship(data.internship);
  const footerGrid = element('div', 'footer-grid');
  renderListSection('Certifications', data.certifications, footerGrid);
  renderListSection('Languages', data.languages, footerGrid);
  content.append(footerGrid);
  if (data.achievements?.status === 'verified' && Array.isArray(data.achievements.items)) {
    renderListSection('Achievements & Activities', data.achievements.items);
  } else if (data.achievements?.status === 'illustrative_unverified') {
    const note = addSection(content, 'Activities to Confirm', 'activities-note');
    note.append(element('p', 'body-copy', 'The following items were provided as illustrative placeholders and are not presented as confirmed achievements:'));
    const list = element('ul', 'compact-list');
    data.achievements.items.forEach(item => list.append(element('li', '', item)));
    note.append(list);
  }
}

async function loadResume() {
  try {
    const response = await fetch('resume.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Could not load resume.json (${response.status}).`);
    const data = await response.json();
    renderResume(data);
  } catch (error) {
    console.error('Resume loading failed:', error);
    const message = element('div', 'error-panel');
    message.append(element('h1', '', 'Resume could not be loaded'));
    message.append(element('p', '', 'Run this project through a local web server so the browser can fetch resume.json.'));
    message.append(element('p', 'error-detail', error.message));
    content.replaceChildren(message);
  }
}

document.getElementById('print-button').addEventListener('click', () => window.print());
document.getElementById('download-button').addEventListener('click', () => window.print());
loadResume();
