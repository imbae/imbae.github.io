import foundation from '../engineering-content/foundation.js';
import realtime from '../engineering-content/realtime.js';
import integration from '../engineering-content/integration.js';
import quality from '../engineering-content/quality.js';
import caseStudies from '../engineering-content/case-studies.js';

// Each lesson is authored independently; the attachment is a topic inventory,
// not evidence that these illustrative examples shipped in a product.
const lessons = [...foundation, ...realtime, ...integration, ...quality];
export default lessons.map((entry, index) => ({ ...entry, number: index + 1,
  caseStudy: caseStudies[entry.slug],
  previous: lessons[index - 1]?.slug, next: lessons[index + 1]?.slug,
}));
