import { render } from 'preact';
import { App } from './app';
import styles from './index.css?inline';

const WIDGET_ID = 'offsprint-feedback-widget';

function init() {
    if (document.getElementById(WIDGET_ID)) return;

    const container = document.createElement('div');
    container.id = WIDGET_ID;
    document.body.appendChild(container);

    const shadow = container.attachShadow({ mode: 'open' });

    const styleTag = document.createElement('style');
    styleTag.textContent = styles;
    shadow.appendChild(styleTag);

    const mountPoint = document.createElement('div');
    shadow.appendChild(mountPoint);

    render(<App />, mountPoint);
}

if (document.readyState === 'complete') {
    init();
} else {
    window.addEventListener('load', init);
}
