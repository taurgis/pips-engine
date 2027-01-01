/**
 * @file The richer light of rich-light.js, as the end of the toon light of
 * materials.js: each part only where its define stands, so a material without
 * one compiles as it did.
 */

export const RICH_END = /* glsl */`	#ifdef PIP_SHADE
	// The side in the shade takes the colour of the sky, the side in the sun turns warm.
	reflectedLight.indirectDiffuse *= mix( pipCool, vec3( 1.0 ), saturate( pipLit ) );
	reflectedLight.directDiffuse *= pipWarm;
	#endif
	#ifdef PIP_GROUND
	// pipGround: floor, height, how much is left of the light at the foot, how much of the ground's colour comes back.
	// The height of this point in the world. What looks up is spared, or a flat thing on the ground would go dark.
	float pipHigh = dot( viewMatrix[1].xyz, geometryPosition ) + cameraPosition.y;
	float pipLook = dot( geometryNormal, viewMatrix[1].xyz );
	float pipLow = ( 1.0 - smoothstep( pipGround.x, pipGround.x + pipGround.y, pipHigh ) ) * ( 1.0 - 0.85 * saturate( pipLook ) );
	float pipUnder = saturate( 0.45 - 0.75 * pipLook ) * ( 1.0 - smoothstep( pipGround.x, pipGround.x + pipGround.y * 4.0, pipHigh ) );
	reflectedLight.directDiffuse *= mix( 1.0, pipGround.z, pipLow );
	reflectedLight.indirectDiffuse *= mix( 1.0, pipGround.z, pipLow );
	reflectedLight.indirectDiffuse += pipBounce * ( material.diffuseContribution * 0.6 + 0.1 ) * pipGround.w * ( pipLow + pipUnder * 0.7 );
	#endif
	#ifdef PIP_RIM
	// pipEdge: where the rim begins and is full, and how much of the sky lies on what looks up.
	float pipTop = dot( geometryNormal, viewMatrix[1].xyz );
	float pipRim = smoothstep( pipEdge.x, pipEdge.y, 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ) ) * smoothstep( -0.25, 0.45, pipTop );
	pipRim += pipEdge.z * smoothstep( 0.15, 0.9, pipTop );
	// Not on flat ground, which would turn pale all over.
	pipRim *= 1.0 - smoothstep( 0.965, 0.995, pipTop );
	reflectedLight.indirectDiffuse += pipSky * ( 0.35 + material.diffuseContribution ) * pipRim;
	#endif
`;
