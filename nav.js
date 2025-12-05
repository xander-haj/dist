/**
 * Navigation Logic Module
 * Handles active state, mobile menu toggling, language selector injection,
 * and dynamic Voice selector injection.
 */
import { initTranslations, t } from './translations.js';
import { initAudio, getVoicesForLanguage, setVoice } from './audio.js';

const PAGES = [
  { id: 'home', file: 'index.html', label: 'Introduction' },
  { id: 'what_is', file: 'what_is_distillation.html', label: 'What is Distillation?' },
  { id: 'concepts', file: 'core_concepts.html', label: 'Core Concepts' },
  { id: 'vs', file: 'distillation_vs_compression.html', label: 'Distillation vs Compression' },
  { id: 'sizes', file: 'choosing_model_sizes.html', label: 'Target Model Sizes' },
  { id: 'data', file: 'data_for_distillation.html', label: 'Data Engineering' },
  { id: 'pipelines', file: 'pipelines.html', label: 'Distillation Pipelines' },
  { id: 'eval', file: 'evaluating_distilled_models.html', label: 'Evaluation' },
  { id: 'tradeoffs', file: 'practical_tradeoffs_case_studies.html', label: 'Tradeoffs & Cases' },
  { id: 'glossary', file: 'glossary.html', label: 'Glossary' }
];

export function initNavigation() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  

  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('active');
    }
  });


  const menuBtn = document.querySelector('.menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
    
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 1024 && 
          !sidebar.contains(e.target) && 
          !menuBtn.contains(e.target) && 
          sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
      }
    });
  }


  const topBar = document.getElementById('top-bar');
  if (topBar) {
      const controlsHTML = `
        <select id="lang-select" class="tool-select" style="width: auto; padding: 0.4rem 1.5rem;" title="Select Language">
          <option value="en">English</option>
          <option value="zh">中文</option>
          <option value="ar">العربية</option>
        </select>

        <!-- Voice Dropdown: Hidden by default until voices load -->
        <select id="voice-select" class="tool-select" style="width: auto; min-width: 120px; max-width: 200px; display: none;" title="Select Voice/Accent">
          <!-- Populated dynamically -->
        </select>

        <button id="play-all-btn" class="btn-icon" title="Read Page">
            <i data-lucide="volume-2"></i>
            <span data-i18n="nav.play_all_label">Play</span>
        </button>
      `;
      topBar.innerHTML = controlsHTML;
      
      setupVoiceSelector();
  }

  initTranslations();
  initAudio();


  const currentIndex = PAGES.findIndex(p => p.file === currentPath);
  const mainContent = document.querySelector('main');

  if (currentIndex !== -1 && mainContent && currentPath !== 'glossary.html') {
    const navContainer = document.createElement('div');
    navContainer.className = 'page-nav-buttons';

    const prevPage = currentIndex > 0 ? PAGES[currentIndex - 1] : null;
    const nextPage = currentIndex < PAGES.length - 1 && PAGES[currentIndex + 1].id !== 'glossary' ? PAGES[currentIndex + 1] : null;

    let html = '';
    if (prevPage) {
      html += `<a href="${prevPage.file}" class="nav-btn"><i data-lucide="arrow-left" class="rtl-flip"></i> <span data-i18n="nav.${prevPage.id}">${prevPage.label}</span></a>`;
    } else {
      html += `<span></span>`;
    }

    if (nextPage) {
      html += `<a href="${nextPage.file}" class="nav-btn"><span data-i18n="nav.${nextPage.id}">${nextPage.label}</span> <i data-lucide="arrow-right" class="rtl-flip"></i></a>`;
    }

    navContainer.innerHTML = html;
    mainContent.appendChild(navContainer);
    
    if (window.lucide) window.lucide.createIcons();
  }
}

function setupVoiceSelector() {
  const voiceSelect = document.getElementById('voice-select');
  if (!voiceSelect) return;

  const populate = () => {
    const currentLang = document.documentElement.lang || 'en';

    const voices = getVoicesForLanguage(currentLang);
    
    voiceSelect.innerHTML = '';
    

    const autoOption = document.createElement('option');
    autoOption.value = "";
    autoOption.text = t('nav.voice_auto') || "Auto (Default)";
    voiceSelect.appendChild(autoOption);

    if (voices.length === 0) {

      voiceSelect.style.display = 'none';
      return;
    }

    voiceSelect.style.display = 'block';

    voices.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;

      opt.text = v.name.replace(/(Microsoft|Google|Apple) /g, ''); 
      voiceSelect.appendChild(opt);
    });


    const savedVoice = localStorage.getItem('distill-voice');
    if (savedVoice) {

        const exists = voices.some(v => v.voiceURI === savedVoice);
        if (exists) {
            voiceSelect.value = savedVoice;
        } else {
            voiceSelect.value = ""; // Reset UI if mismatch
        }
    } else {
        voiceSelect.value = "";
    }
  };

  voiceSelect.addEventListener('change', (e) => {
    setVoice(e.target.value);
  });


  window.addEventListener('voicesReady', populate);
  window.addEventListener('languageChanged', populate);
  window.addEventListener('voicePreferenceReset', () => {

      voiceSelect.value = "";
  });
  

  populate();
}
