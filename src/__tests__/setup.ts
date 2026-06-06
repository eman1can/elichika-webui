import '@testing-library/jest-dom';

// TanStack Virtual uses ResizeObserver to watch scroll container size.
// jsdom doesn't provide it, so stub it out so the virtualizer initialises
// without throwing.  Callbacks are never fired, so the container size stays 0
// and the virtualizer renders only items within the overscan window (≥ 5).
class ResizeObserverStub {
    observe()   {}
    unobserve() {}
    disconnect() {}
}
window.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
