export const STATES = {
    IDLE: 'IDLE',
    MAIN_MENU: 'MAIN_MENU',
    WAITING_PHOTO: 'WAITING_PHOTO',
    CHOOSE_STYLE: 'CHOOSE_STYLE',
    GENERATING: 'GENERATING',
    PAYWALL: 'PAYWALL',
};

export const userState = new Map();
export const userPhotos = new Map();

export const setState = (userId, state) => userState.set(userId, state);
export const getState = (userId) => userState.get(userId) || STATES.IDLE;
