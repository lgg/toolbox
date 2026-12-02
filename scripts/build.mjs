// Backward-compatible maintenance alias. A checkout is already a deployable site.
import {syncStatic} from './prepare-static.mjs';
console.log('Updated checked-in static site; cache '+await syncStatic());
