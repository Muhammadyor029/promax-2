import './alif/base.css';
import './alif/alif.css';
import './alif/liquid-glass.css';
import './alif/scene-app.js';
import './alif/alif-ui.js';
import './alif/kids.css';
import './alif/sphere.css';
import './alif/pwa-install.js';
import './alif/quest.css';
import './alif/quest-materials.css';
import './alif/quest-catalog.css';
import './alif/moonlight.css';
import './alif/snow-trail.css';
import './alif/school-games.css';
import './alif/game-experience.css';
import './alif/expeditions.css';
import './alif/learning.css';
import './alif/rest.css';
import { mountQuestEmblems } from './alif/quest-emblems.js';

import { initTouchFeedback } from './alif/game-experience.js';

mountQuestEmblems();
initTouchFeedback();
