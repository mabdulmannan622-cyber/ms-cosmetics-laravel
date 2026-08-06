const SUPABASE_URL = 'https://kyubojrkltexsyizimrc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable__QhQL9IjjeDQeiGCApNhhQ_AUGx4eEm';

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Automatically load Meta (Facebook) Pixel if configured in Admin Dashboard
(async function initMetaPixel() {
    try {
        if (!supabaseClient) return;
        const { data } = await supabaseClient.from('settings').select('value').eq('key', 'facebook-pixel-id').single();
        if (data && data.value && data.value.trim() !== '') {
            const pixelId = data.value.trim();
            if (document.getElementById('meta-pixel-script')) return;
            
            !(function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;t.id='meta-pixel-script';
            s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)})(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            
            fbq('init', pixelId);
            fbq('track', 'PageView');
            console.log('Meta Pixel initialized with ID:', pixelId);
        }
    } catch(e) {
        // Silent catch
    }
})();
