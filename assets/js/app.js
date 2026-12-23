/**
 * Konkan Resort front-end entry point.
 *
 * Each component looks for its own markup and returns early when it is absent,
 * so this one file is loaded on every page. A failure in one component is
 * logged and does not stop the others from starting.
 */
import { initNavigation } from './components/navigation.js';
import { initHeader } from './components/header.js';
import { initHeroSlider } from './components/hero-slider.js';
import { initScrollReveal } from './components/scroll-reveal.js';
import { initCounters } from './components/counters.js';
import { initBookingForms } from './components/booking-form.js';
import { initGallery } from './components/gallery.js';
import { initTestimonials } from './components/testimonials.js';
import { initTabs } from './components/tabs.js';
import { initFaq } from './components/faq.js';
import { initEnquiryForm } from './components/enquiry-form.js';
import { initNewsletter } from './components/newsletter.js';
import { initFooter } from './components/footer.js';

const components = [
  initNavigation,
  initHeader,
  initHeroSlider,
  initScrollReveal,
  initCounters,
  initBookingForms,
  initGallery,
  initTestimonials,
  initTabs,
  initFaq,
  initEnquiryForm,
  initNewsletter,
  initFooter
];

components.forEach(init => {
  try {
    init();
  } catch (error) {
    console.error(`[konkan-resort] ${init.name} failed to start`, error);
  }
});
