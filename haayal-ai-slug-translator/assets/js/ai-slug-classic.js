/**
 * Classic editor: "Regenerate slug" button next to the permalink.
 *
 * The button markup is part of the sample-permalink HTML, which WordPress
 * re-renders via AJAX whenever the slug is edited, so the click handler is
 * delegated on the document.
 */
( function () {
	'use strict';

	if ( typeof haayalClassic === 'undefined' ) {
		return;
	}

	var AI_ICON =
		'<svg aria-hidden="true" class="haayal-badge-icon" width="13" height="13" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
		'<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8z"/></svg>';

	function showTooltip( btn, message ) {
		var tip = document.createElement( 'div' );
		tip.className = 'haayal-slug-tooltip';
		tip.textContent = message;
		document.body.appendChild( tip );

		var rect = btn.getBoundingClientRect();
		var top  = rect.top - tip.offsetHeight - 6;
		if ( top < 4 ) { top = rect.bottom + 6; }
		var left = rect.left + rect.width / 2 - tip.offsetWidth / 2;
		if ( left < 4 ) { left = 4; }

		tip.style.top  = top + 'px';
		tip.style.left = left + 'px';

		setTimeout( function () {
			tip.style.opacity = '0';
			setTimeout( function () { if ( tip.parentNode ) { tip.parentNode.removeChild( tip ); } }, 300 );
		}, 3000 );
	}

	function setText( id, value ) {
		var el = document.getElementById( id );
		if ( el ) { el.textContent = value; }
	}

	function setValue( id, value ) {
		var el = document.getElementById( id );
		if ( el ) { el.value = value; }
	}

	document.addEventListener( 'click', function ( e ) {
		var btn = e.target.closest ? e.target.closest( '#haayal-regen-btn' ) : null;
		if ( ! btn ) {
			return;
		}
		e.preventDefault();
		if ( btn.disabled ) {
			return;
		}

		var titleEl = document.getElementById( 'title' );
		if ( ! titleEl || ! titleEl.value.trim() ) {
			return;
		}

		var origHTML        = btn.innerHTML;
		var translatingText = btn.getAttribute( 'data-translating' ) || '';
		var alreadyBest     = btn.getAttribute( 'data-already-best' ) || '';
		var oldSlug         = ( document.getElementById( 'editable-post-name' ) || {} ).textContent || '';

		btn.disabled = true;
		var icon = btn.querySelector( 'svg' );
		if ( icon ) { icon.classList.add( 'haayal-icon-spin' ); }
		btn.childNodes.forEach( function ( n ) { if ( n.nodeType === 3 ) { n.textContent = translatingText; } } );

		fetch( haayalClassic.restUrl, {
			method: 'POST',
			credentials: 'same-origin',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': haayalClassic.nonce
			},
			body: JSON.stringify( { title: titleEl.value.trim(), post_id: haayalClassic.postId } )
		} )
			.then( function ( r ) { return r.json(); } )
			.then( function ( data ) {
				btn.disabled  = false;
				btn.innerHTML = origHTML;

				// The free quota has just run out: the button can't do anything until it is renewed.
				if ( data && data.code === 'quota_exhausted' ) {
					btn.remove();
					return;
				}

				if ( ! data || typeof data.slug !== 'string' || ! data.slug ) {
					return;
				}

				if ( data.slug.trim() === oldSlug.trim() ) {
					showTooltip( btn, alreadyBest );
					return;
				}

				// Hidden form input (submitted on save), editable field and visible permalink.
				setValue( 'post_name', data.slug );
				setValue( 'new-post-slug', data.slug );
				setText( 'editable-post-name', data.slug );
				setText( 'editable-post-name-full', data.slug );

				// Swap the badge back to "AI".
				var indicator = document.querySelector( '.ai-slug-indicator' );
				if ( indicator ) {
					indicator.classList.remove( 'haayal-pill--edited' );
					indicator.classList.add( 'haayal-pill--ai' );
					indicator.innerHTML = AI_ICON;
					indicator.appendChild( document.createTextNode( haayalClassic.aiBadgeLabel ) );
				}
			} )
			.catch( function () {
				btn.disabled  = false;
				btn.innerHTML = origHTML;
			} );
	} );
} )();
