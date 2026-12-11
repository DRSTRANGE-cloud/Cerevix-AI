export default function BrandWordmark({ compact = false }) {
    return <span className={`brand-wordmark${compact ? ' brand-wordmark--compact' : ''}`} aria-label="Cerevix AI"><span>CEREVIX</span><span className="brand-accent">AI</span></span>
}
