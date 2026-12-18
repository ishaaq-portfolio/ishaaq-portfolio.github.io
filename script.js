(function () {
  'use strict';

  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var toast = document.getElementById('toast');
  var timer;

  function setText(selector, value) {
    var el = document.querySelector(selector);
    if (el && value !== undefined && value !== null) {
      el.textContent = value;
    }
  }

  function setSection(id, heading, subtitle) {
    var section = document.getElementById(id);
    if (!section) return;

    var h = section.querySelector('h2');
    var p = section.querySelector('.sub');

    if (h && heading) h.textContent = heading;
    if (p && subtitle) p.textContent = subtitle;
  }

  function make(tag, className, value) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  }

  // Footer year
  var year = document.getElementById('yr');
  if (year) year.textContent = new Date().getFullYear();

  // Header shadow
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (burger && menu) {
    burger.addEventListener('click', function () {
      setMenu(!menu.classList.contains('open'));
    });

    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  // Placeholder link messages
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2800);
  }

  // Load CMS content
  fetch('content.json')
    .then(function (response) {
      if (!response.ok) throw new Error('Content could not be loaded');
      return response.json();
    })
    .then(function (data) {

      // HOME
      setText('.hero h1', data.name);
      setText('.hero .headline', data.headline);
     const heroPill = document.querySelector('.hero .pill');
if (heroPill) {
  heroPill.innerHTML = '<span class="status-dot"></span>' + (data.hero_status || '');
}
      setText('.hero .lead', data.hero_intro);

      var photo = document.querySelector('.hero .profile-photo');
      if (photo && data.profile_photo) {
        photo.src = data.profile_photo;
        photo.alt = data.name || 'Profile photo';
      }

      var cv = document.getElementById('cv');
      if (cv) {
        cv.textContent = data.hero_cv_button || 'Download CV';
        if (data.cv) {
          cv.href = data.cv;
          cv.style.display = '';
        } else {
          cv.style.display = 'none';
        }
      }

      var projectButton = document.querySelector('.hero .actions a[href="#projects"]');
      if (projectButton) {
        projectButton.textContent = data.hero_projects_button || 'View my projects';
      }

      // ABOUT
      setSection('about', data.about_heading, data.about_subtitle);

      var prose = document.querySelector('#about .prose');
      if (prose) {
        prose.replaceChildren();

        var paragraphs = data.about_paragraphs || [];
        if (paragraphs.length) {
          paragraphs.forEach(function (item) {
            prose.appendChild(make('p', '', item));
          });
        } else if (data.about) {
          prose.appendChild(make('p', '', data.about));
        }

        if (data.facts && data.facts.length) {
          var facts = make('div', 'facts');

          data.facts.forEach(function (item) {
            var box = make('div');
            box.appendChild(make('strong', '', item.value));
            box.appendChild(make('span', '', item.description));
            facts.appendChild(box);
          });

          prose.appendChild(facts);
        }
      }

      // EDUCATION
      setSection('education', data.education_heading, data.education_subtitle);

      var education = document.querySelector('#education .grid2');
      if (education) {
        education.replaceChildren();

        (data.education || []).forEach(function (item) {
          var card = make('article', 'card edu');
          var badge = make('span', 'badge', item.status || '');
          var heading = make('h3', '', item.qualification || '');
          var institution = make('p', '', item.institution || '');
          card.append(badge, heading, institution);

          if (item.description) {
            card.appendChild(make('p', '', item.description));
          }

          if (item.year) {
            card.appendChild(make('p', 'ph', item.year));
          }

          education.appendChild(card);
        });
      }

      // TECHNICAL SKILLS
      setSection('technical', data.technical_heading, data.technical_subtitle);

      var technical = document.querySelector('#technical .grid4');
      if (technical) {
        technical.replaceChildren();

        (data.technical_skills || []).forEach(function (group) {
          var card = make('article', 'card sk');
          card.appendChild(make('h3', '', group.category || ''));

          var list = make('ul', 'chips');

          (group.items || []).forEach(function (skill) {
            list.appendChild(make('li', '', skill));
          });

          card.appendChild(list);
          technical.appendChild(card);
        });
      }

      // LANGUAGES
      var technicalWrap = document.querySelector('#technical .wrap');
      if (technicalWrap && data.languages) {
        var oldLanguages = document.getElementById('language-card');
        if (oldLanguages) oldLanguages.remove();

        var languageCard = make('article', 'card sk');
        languageCard.id = 'language-card';
        languageCard.style.marginTop = '20px';
        languageCard.appendChild(make('h3', '', 'Languages'));

        var languageList = make('ul', 'chips');

        data.languages.forEach(function (language) {
          languageList.appendChild(make('li', '', language));
        });

        languageCard.appendChild(languageList);
        technicalWrap.appendChild(languageCard);
      }

      // PROFESSIONAL SKILLS
      setSection('professional', data.professional_heading, data.professional_subtitle);

      var professional = document.querySelector('#professional .grid3');
      if (professional) {
        professional.replaceChildren();

        (data.professional_skills || []).forEach(function (item) {
          var card = make('article', 'card');
          card.appendChild(make('h3', '', item.title || ''));
          card.appendChild(make('p', '', item.description || ''));
          professional.appendChild(card);
        });
      }

      // PROJECTS
      setSection('projects', data.projects_heading, data.projects_subtitle);

      var projects = document.querySelector('#projects .wrap');
      if (projects) {
        projects.querySelectorAll('.card').forEach(function (card) {
          card.remove();
        });

        (data.projects || []).forEach(function (project) {
          var card = make('article', 'card');
          card.style.padding = '0';
          card.style.overflow = 'hidden';
          card.style.display = 'grid';
          card.style.gridTemplateColumns = 'repeat(auto-fit,minmax(min(100%,340px),1fr))';

          if (project.image) {
            var imageLink = make('a');
            imageLink.href = project.image;
            imageLink.target = '_blank';
            imageLink.rel = 'noopener';
            imageLink.style.display = 'block';
            imageLink.style.alignSelf = 'center';
            imageLink.style.width = '100%';

            var img = make('img');
            img.src = project.image;
            img.alt = project.title || 'Project image';
            img.style.width = '100%';
            img.style.height = 'auto';
            img.style.objectFit = 'contain';

            imageLink.appendChild(img);
            card.appendChild(imageLink);
          }

          var details = make('div');
          details.style.padding = '2rem';

          details.appendChild(make('h3', '', project.title || ''));
          details.appendChild(make('p', '', project.description || ''));

          if (project.project_link) {
            var button = make('a', 'btn small', 'View Excel Project');
            button.href = project.project_link;
            button.target = '_blank';
            button.rel = 'noopener noreferrer';
            button.style.display = 'inline-block';
            button.style.marginTop = '15px';
            details.appendChild(button);
          }

          card.appendChild(details);
          projects.appendChild(card);
        });
      }

      // CERTIFICATES
      setSection('certificates', data.certificates_heading, data.certificates_subtitle);

      var certificates = document.querySelector('#certificates .grid3');
      if (certificates) {
        certificates.replaceChildren();

        (data.certificates || []).forEach(function (item) {
          var card = make('article', 'card cert');
          card.appendChild(make('h3', '', item.title || ''));
          card.appendChild(make('p', '', item.institution || ''));

          if (item.year) {
            card.appendChild(make('p', 'ph', item.year));
          }

          if (item.file) {
            var link = make('a', 'btn small', 'View Certificate');
            link.href = item.file;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            card.appendChild(link);
          }

          certificates.appendChild(card);
        });
      }

      // PRACTICAL EXPERIENCE
      setSection('experience', data.experience_heading, data.experience_subtitle);

      var experience = document.querySelector('#experience .timeline');
      if (experience) {
        experience.replaceChildren();

        (data.experience || []).forEach(function (item) {
          var entry = make('li');
          entry.appendChild(make('h3', '', item.title || ''));

          if (item.company) {
            entry.appendChild(make('p', '', item.company));
          }

          entry.appendChild(make('p', '', item.description || ''));

          if (item.dates) {
            entry.appendChild(make('p', 'ph', item.dates));
          }

          experience.appendChild(entry);
        });
      }

      // CONTACT
      setSection('contact', data.contact_heading, data.contact_subtitle);

      var contact = document.querySelector('#contact .links');
      if (contact) {
        contact.replaceChildren();

        function addContact(label, value, href) {
          if (!value) return;

          var li = make('li');
          li.appendChild(make('span', '', label));

          var link = make('a', '', value);
          link.href = href;
          li.appendChild(link);
          contact.appendChild(li);
        }

        addContact('Email', data.email, 'mailto:' + data.email);
        addContact('Phone', data.phone, 'tel:' + (data.phone || '').replace(/\s/g, ''));

        addContact('LinkedIn', data.linkedin, data.linkedin);
        addContact('GitHub', data.github, data.github);
      }

      // NAVIGATION
      if (data.navigation && menu) {
        var labels = {
          home: '#home',
          about: '#about',
          education: '#education',
          skills: '#technical',
          projects: '#projects',
          certificates: '#certificates',
          experience: '#experience',
          contact: '#contact'
        };

        Object.keys(labels).forEach(function (key) {
          var link = menu.querySelector('a[href="' + labels[key] + '"]');
          if (link && data.navigation[key]) {
            link.textContent = data.navigation[key];
          }
        });
      }

      // FOOTER
      var footer = document.querySelector('footer .wrap p');
      if (footer) {
        footer.textContent = '© ' + new Date().getFullYear() + ' ' +
          (data.name || '') + '. ' + (data.footer_text || 'All rights reserved.');
      }

      // Placeholder links
      document.querySelectorAll('[data-soon]').forEach(function (link) {
        link.setAttribute('aria-disabled', 'true');
        link.addEventListener('click', function (e) {
          e.preventDefault();
          say(link.getAttribute('data-soon'));
        });
      });

    })
    .catch(function (error) {
      console.error('Portfolio content could not load:', error);
    });

})();
