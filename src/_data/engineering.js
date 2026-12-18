import foundation from '../engineering-content/foundation.js';
import communicationMedia from '../engineering-content/communication-media.js';
import realtime from '../engineering-content/realtime.js';
import integration from '../engineering-content/integration.js';
import quality from '../engineering-content/quality.js';
import caseStudies from '../engineering-content/case-studies.js';
import learningGraph from '../engineering-content/learning-graph.js';

// Each lesson is authored independently; the attachment is a topic inventory,
// not evidence that these illustrative examples shipped in a product.
const lessons = [...communicationMedia, ...foundation, ...realtime, ...integration, ...quality];
export default lessons.map((entry, index) => ({ ...entry, number: index + 1,
  caseStudy: caseStudies[entry.slug],
  related: (learningGraph[entry.slug] ?? []).map(slug => lessons.find(candidate => candidate.slug === slug)).filter(Boolean),
  previous: lessons[index - 1]?.slug, next: lessons[index + 1]?.slug,
}));
