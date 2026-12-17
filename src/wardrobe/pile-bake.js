import {garmentFit} from './pile-pressure.js';

// Save the collar and hem in bind space. Use fresh landmarks and a private
// shoe surface so an export during a jump cannot disturb the active pose.
export function garmentSeams(model){
  return garmentFit(model)?.bindPose()??{};
}
