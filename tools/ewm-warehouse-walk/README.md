# EWM warehouse walk: render source

Source for the film behind `/learn/sap-ewm-warehouse` (page files: `public/learn/sap-ewm-warehouse/`).
The scroll engine is [oso95/scroll-world](https://github.com/oso95/scroll-world) (MIT), unmodified.
The footage is our own Three.js scene, rendered offline, so there are no AI video costs.

To change the warehouse, work in a copy of this folder outside the repo:

1. `npm i puppeteer-core`, and copy `node_modules/three/build` from the site to `three/build`.
2. Edit `scene.js` (objects, labels, camera path `K`, reveal times `REV`).
3. Test stills: `node render.mjs still 1280 720 16 0.5,1.5,2.5`
4. Film: `node render.mjs film 1920 1080 16 120 fd`, then `node render.mjs film 720 1280 16 120 fm` (about 25 minutes; existing frames are skipped, so delete the ones you want redone).
5. `bash encode.sh fd fm <repo>/public/learn/sap-ewm-warehouse 28 28`
6. `node qa.mjs http://localhost:3125/learn/sap-ewm-warehouse` checks five screen sizes.

## Course page film (`/courses/sap-ewm`)

Same scene with the `promo` switch: 42X signs, extra forklifts, moving conveyor, and an opening where the building draws itself. Files go to `public/walks/sap-ewm/`.

1. Opening: `node render.mjs intro 1920 1080 16 105 pdi promo`, then `node render.mjs intro 720 1280 16 105 pmi promo`
2. Walk: `node render.mjs film 1920 1080 16 96 pd promo`, then `node render.mjs film 720 1280 16 96 pm promo`
3. `bash encode-promo.sh <repo>/public/walks/sap-ewm`
4. `node qa-course.mjs http://localhost:3125/courses/sap-ewm`

The page copy lives in `data/course-landing/sap-ewm.ts` (`walk`), the player in `components/courses/landing/WarehouseWalk.tsx`.

## Both films

Text on the tutorial page lives in `walk.js`. Each clip's last frame is the next clip's first frame: keep it that way or the joins will jump.
