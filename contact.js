/* barAngel Wonder AI — discreet public contact desk */
(function(){
 'use strict';
 const BW=window.BW,$=BW.$,esc=BW.esc;
 BW.views.contact={
  init(){},
  show(){
   const root=$('#v-contact');if(!root)return;
   root.innerHTML='<section class="ba-contact-wrap"><header class="ba-contact-hero"><span class="ba-contact-kicker">BARANGEL · OFFICIAL CONTACT</span><h1>Connect with barAngel</h1><p>For project enquiries, collaboration, feedback or support, send a message below or use one of the direct contact channels.</p></header><div class="ba-contact-grid"><article class="ba-contact-card"><span class="ba-contact-label">DIRECT CONTACT</span><h2>WhatsApp</h2><p>Send a direct message to the barAngel contact line.</p><a class="ba-contact-link" href="https://wa.me/256741704486" target="_blank" rel="noopener noreferrer">Open WhatsApp ↗</a><small>+256 741 704 486</small></article><article class="ba-contact-card"><span class="ba-contact-label">EMAIL</span><h2>Email barAngel</h2><p>Use the existing project contact inbox. A separate Gmail account is not required.</p><a class="ba-contact-link" href="mailto:wandabarangel@gmail.com">wandabarangel@gmail.com ↗</a></article></div><form id="ba-contact-form" class="ba-contact-form"><span class="ba-contact-label">PRIVATE MESSAGE FORM</span><h2>Send a message</h2><p>Your message is sent to the private barAngel inbox when secure cloud storage is available. The site will confirm only after saving succeeds.</p><label>Your name<input name="name" required maxlength="100" autocomplete="name" placeholder="Enter your name"></label><label>Email address <small>(optional)</small><input name="email" type="email" maxlength="254" autocomplete="email" placeholder="Where we can reply"></label><label>Message<textarea name="message" required minlength="8" maxlength="5000" rows="5" placeholder="Write your message…"></textarea></label><button class="btn gold" type="submit">Send message</button><p id="ba-contact-status" class="ba-contact-status" role="status" aria-live="polite"></p></form><p class="ba-contact-foot">Contact details are kept inside this dedicated page, not displayed across the public site.</p></section>';
   const form=$('#ba-contact-form',root),status=$('#ba-contact-status',root);
   form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button[type=submit]');const data=Object.fromEntries(new FormData(form).entries());b.disabled=true;b.textContent='Saving message…';status.textContent='';status.className='ba-contact-status';
    try{const r=await BW.api('/api/contact',{method:'POST',body:data,timeout:30000});if(!r.saved)throw new Error('The server did not confirm that the message was saved.');form.reset();status.textContent='Your message has been saved. Thank you for contacting barAngel.';status.classList.add('ok');}
    catch(err){status.textContent=(err.message||'Message could not be saved.')+' You can use the WhatsApp or email links above.';status.classList.add('bad');}
    finally{b.disabled=false;b.textContent='Send message';}
   };
  }
 };
})();
