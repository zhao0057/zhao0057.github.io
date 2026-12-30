import {drawLocal} from '../art/locals.mjs';

export function passers(){
    return {
        draw(c,p,q,frame,t,alpha){drawLocal(c,p,q,frame,t,alpha)},
        // Sheets are shared across rooms. This view owns no offscreen canvases.
        clear(){}
    };
}
