const skillItems = [
  {
    icon: '</>',
    title: 'Développement',
    description: 'Création de solutions numériques et réalisation de projets.'
  },
  {
    icon: '∑',
    title: 'Mathématiques',
    description: 'Appui en mathématiques et accompagnement dans la résolution de problèmes.'
  },
  {
    icon: '♫',
    title: 'Musique & guitare',
    description: 'Initiation à la guitare et accompagnement musical.'
  }
];

const testimonials = [];
let activeProjectIndex = 0;
let activeTestimonialIndex = 0;

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

function revealElements(elements) {
  if (!revealObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  elements.forEach(element => {
    element.classList.add('reveal');
    revealObserver.observe(element);
  });
}

function renderSocialLinks(container, socialLinks) {
  container.replaceChildren();

  Object.entries(socialLinks || {}).forEach(([name, url]) => {
    if (!url) return;

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = name.charAt(0).toUpperCase() + name.slice(1);
    container.appendChild(link);
  });
}

async function loadProfile() {
  try {
    const response = await fetch('/api/profile');
    if (!response.ok) {
      throw new Error(`Chargement du profil impossible (${response.status})`);
    }

    const profile = await response.json();
    const name = profile.name || 'Ariel Nzapanda';

    document.getElementById('profile-name').textContent = name;
    document.getElementById('brand-name').textContent = name;
    document.getElementById('footer-name').textContent = name;
    document.getElementById('profile-title').textContent = profile.title || '';
    document.getElementById('profile-bio').textContent = profile.bio || '';

    const phoneLink = document.getElementById('contact-phone');
    const whatsappLink = document.getElementById('contact-whatsapp');
    const phone = profile.phone || '';
    const internationalPhone = phone.replace(/[^\d+]/g, '');
    const whatsappNumber = phone.replace(/\D/g, '');

    if (phone) {
      phoneLink.href = `tel:${internationalPhone}`;
      phoneLink.querySelector('strong').textContent = phone;
      whatsappLink.href = `https://wa.me/${whatsappNumber}`;
    } else {
      phoneLink.hidden = true;
      whatsappLink.hidden = true;
    }

    const emailLink = document.getElementById('contact-email');
    const email = profile.email || '';
    if (email && !email.includes('example.')) {
      emailLink.href = `mailto:${email}`;
      document.getElementById('contact-email-label').textContent = email;
      emailLink.hidden = false;
    }

    renderSocialLinks(document.getElementById('profile-social'), profile.social);
    renderSocialLinks(document.getElementById('footer-social'), profile.social);
  } catch (error) {
    console.error('Erreur profil:', error);
  }
}

function createProjectPreview(title) {
  const visual = document.createElement('div');
  visual.className = 'project-visual';
  visual.setAttribute('role', 'img');
  visual.setAttribute('aria-label', `Capture d'écran à ajouter pour ${title}`);

  const windowPreview = document.createElement('div');
  windowPreview.className = 'preview-window';

  const topbar = document.createElement('div');
  topbar.className = 'preview-topbar';
  for (let i = 0; i < 3; i += 1) {
    topbar.appendChild(document.createElement('i'));
  }

  const previewContent = document.createElement('div');
  previewContent.className = 'preview-content';
  const titleBar = document.createElement('span');
  titleBar.className = 'preview-bar short';
  const descriptionBar = document.createElement('span');
  descriptionBar.className = 'preview-bar';
  const tiles = document.createElement('div');
  tiles.className = 'preview-tiles';
  for (let i = 0; i < 3; i += 1) {
    tiles.appendChild(document.createElement('i'));
  }
  previewContent.append(titleBar, descriptionBar, tiles);
  windowPreview.append(topbar, previewContent);

  const caption = document.createElement('span');
  caption.className = 'preview-caption';
  caption.textContent = 'Capture du projet à ajouter';
  visual.append(windowPreview, caption);
  return visual;
}

function createProjectVisual(project) {
  const imageUrl = typeof project.image === 'string' ? project.image.trim() : '';
  const isPlaceholder = /via\.placeholder\.com|placehold\.co/i.test(imageUrl);
  if (!imageUrl || isPlaceholder) {
    return createProjectPreview(project.title);
  }

  const visual = document.createElement('div');
  visual.className = 'project-visual';

  const image = document.createElement('img');
  image.className = 'project-image';
  image.src = imageUrl;
  image.alt = `Capture d'écran de ${project.title}`;
  image.loading = 'lazy';
  image.onerror = () => visual.replaceWith(createProjectPreview(project.title));
  visual.appendChild(image);
  return visual;
}

function createProjectCard(project, index, total) {
  const card = document.createElement('article');
  card.className = 'project-card';
  card.setAttribute('role', 'group');
  card.setAttribute('aria-roledescription', 'diapositive');
  card.setAttribute('aria-label', `Projet ${index + 1} sur ${total}`);
  card.appendChild(createProjectVisual(project));

  const info = document.createElement('div');
  info.className = 'project-info';

  const projectIndex = document.createElement('p');
  projectIndex.className = 'project-index';
  projectIndex.textContent = `PROJET ${String(index + 1).padStart(2, '0')}`;

  const title = document.createElement('h3');
  title.textContent = project.title || 'Projet sans titre';

  const description = document.createElement('p');
  description.textContent = project.description || '';
  info.append(projectIndex, title, description);

  const technologies = document.createElement('div');
  technologies.className = 'techs';
  (Array.isArray(project.technologies) ? project.technologies : []).forEach(technology => {
    const tag = document.createElement('span');
    tag.className = 'tech';
    tag.textContent = technology;
    technologies.appendChild(tag);
  });
  info.appendChild(technologies);

  const linkIsPlaceholder = /^https?:\/\/(?:www\.)?github\.com\/?$/i.test(project.link || '');
  if (project.link && !linkIsPlaceholder) {
    const link = document.createElement('a');
    link.className = 'project-link';
    link.href = project.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Consulter le projet ↗';
    info.appendChild(link);
  } else {
    const missingLink = document.createElement('span');
    missingLink.className = 'project-link-unavailable';
    missingLink.textContent = 'Lien de consultation à ajouter';
    info.appendChild(missingLink);
  }

  card.appendChild(info);
  return card;
}

function updateProjectCarousel(projectCount) {
  const track = document.getElementById('projects-list');
  const previous = document.getElementById('projects-prev');
  const next = document.getElementById('projects-next');
  const status = document.getElementById('projects-status');

  if (projectCount === 0) {
    previous.disabled = true;
    next.disabled = true;
    status.textContent = 'Aucun projet à afficher.';
    return;
  }

  track.style.transform = `translateX(-${activeProjectIndex * 100}%)`;
  previous.disabled = activeProjectIndex === 0;
  next.disabled = activeProjectIndex === projectCount - 1;
  status.textContent = `${activeProjectIndex + 1} / ${projectCount}`;
}

async function loadProjects() {
  try {
    const response = await fetch('/api/projects');
    if (!response.ok) {
      throw new Error(`Chargement des projets impossible (${response.status})`);
    }

    const projects = await response.json();
    if (!Array.isArray(projects)) {
      throw new TypeError('La réponse des projets doit être une liste.');
    }

    const track = document.getElementById('projects-list');
    track.replaceChildren();
    projects.forEach((project, index) => {
      track.appendChild(createProjectCard(project, index, projects.length));
    });

    document.getElementById('stat-projects').textContent = String(projects.length).padStart(2, '0');
    updateProjectCarousel(projects.length);
  } catch (error) {
    console.error('Erreur projets:', error);
    document.getElementById('projects-status').textContent = 'Impossible de charger les projets.';
  }
}

function renderSkills() {
  const container = document.getElementById('skills-list');
  skillItems.forEach(skill => {
    const card = document.createElement('article');
    card.className = 'skill-card';

    const icon = document.createElement('span');
    icon.className = 'skill-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = skill.icon;

    const title = document.createElement('h3');
    title.textContent = skill.title;
    const description = document.createElement('p');
    description.textContent = skill.description;
    card.append(icon, title, description);
    container.appendChild(card);
  });

  document.getElementById('stat-domains').textContent = String(skillItems.length).padStart(2, '0');
  revealElements(container.querySelectorAll('.skill-card'));
}

function renderTestimonials() {
  const container = document.getElementById('testimonials-list');
  const previous = document.getElementById('testimonials-prev');
  const next = document.getElementById('testimonials-next');
  const status = document.getElementById('testimonials-status');

  container.replaceChildren();
  if (testimonials.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    const quoteMark = document.createElement('span');
    quoteMark.className = 'empty-state-icon';
    quoteMark.setAttribute('aria-hidden', 'true');
    quoteMark.textContent = '“';
    const message = document.createElement('p');
    message.textContent = 'Aucun témoignage publié pour le moment.';
    const detail = document.createElement('span');
    detail.textContent = 'Les retours pourront être ajoutés ici ultérieurement.';
    emptyState.append(quoteMark, message, detail);
    container.appendChild(emptyState);
    previous.disabled = true;
    next.disabled = true;
    status.textContent = '0 témoignage';
    document.getElementById('stat-testimonials').textContent = '00';
    return;
  }

  const testimonial = testimonials[activeTestimonialIndex];
  const figure = document.createElement('figure');
  figure.className = 'testimonial-card';
  const quote = document.createElement('blockquote');
  quote.textContent = testimonial.comment;

  const person = document.createElement('figcaption');
  person.className = 'testimonial-person';
  if (testimonial.photo) {
    const photo = document.createElement('img');
    photo.src = testimonial.photo;
    photo.alt = '';
    photo.loading = 'lazy';
    person.appendChild(photo);
  } else {
    const avatar = document.createElement('span');
    avatar.className = 'testimonial-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = (testimonial.name || '?').charAt(0).toUpperCase();
    person.appendChild(avatar);
  }

  const details = document.createElement('span');
  const name = document.createElement('strong');
  name.textContent = testimonial.name;
  details.appendChild(name);
  if (testimonial.role) {
    const role = document.createElement('small');
    role.textContent = testimonial.role;
    details.appendChild(role);
  }
  person.appendChild(details);
  figure.append(quote, person);
  container.appendChild(figure);

  previous.disabled = activeTestimonialIndex === 0;
  next.disabled = activeTestimonialIndex === testimonials.length - 1;
  status.textContent = `${activeTestimonialIndex + 1} / ${testimonials.length}`;
  document.getElementById('stat-testimonials').textContent = String(testimonials.length).padStart(2, '0');
}

document.getElementById('projects-prev').addEventListener('click', () => {
  activeProjectIndex = Math.max(0, activeProjectIndex - 1);
  updateProjectCarousel(document.querySelectorAll('.project-card').length);
});

document.getElementById('projects-next').addEventListener('click', () => {
  const count = document.querySelectorAll('.project-card').length;
  activeProjectIndex = Math.min(count - 1, activeProjectIndex + 1);
  updateProjectCarousel(count);
});

document.getElementById('testimonials-prev').addEventListener('click', () => {
  activeTestimonialIndex = Math.max(0, activeTestimonialIndex - 1);
  renderTestimonials();
});

document.getElementById('testimonials-next').addEventListener('click', () => {
  activeTestimonialIndex = Math.min(testimonials.length - 1, activeTestimonialIndex + 1);
  renderTestimonials();
});

document.getElementById('projects-carousel').addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') {
    document.getElementById('projects-prev').click();
  } else if (event.key === 'ArrowRight') {
    document.getElementById('projects-next').click();
  }
});

document.getElementById('year').textContent = new Date().getFullYear();
renderSkills();
renderTestimonials();
revealElements(document.querySelectorAll('.section-heading, .stat-card, .promo-card, .contact-card'));
loadProfile();
loadProjects();
