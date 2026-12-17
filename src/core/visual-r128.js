/* Mantém o visual do protótipo, que foi ajustado no three.js r128.

   Desde então o three.js mudou gerenciamento de cor, unidade das luzes, queda da
   luz pontual, conservação de energia do material padrão e filtro de sombra. As
   cores e intensidades da mesa foram escolhidas a olho com as regras antigas, então
   aqui elas são restauradas, num lugar só. Para adotar a iluminação atual do
   three.js, é este arquivo que sai (e os presets precisam ser recalibrados).

   Os trechos são trocados por texto: se uma atualização do three.js mudar algum
   deles, patch() lança erro em vez de alterar o visual em silêncio. */
import * as THREE from 'three';

/* sem conversão sRGB/linear: as cores vão para a tela como foram escritas */
THREE.ColorManagement.enabled = false;

/* o r128 multiplicava a intensidade de toda luz por π dentro do shader */
export const LUZ = Math.PI;

function patch(chunk, from, to){
  const src = THREE.ShaderChunk[chunk];
  if(src.split(from).length !== 2) throw new Error('visual-r128: trecho não encontrado em ' + chunk + ': ' + from);
  THREE.ShaderChunk[chunk] = src.replace(from, () => to);
}

/* queda da luz pontual com a distância */
patch('lights_pars_begin',
  'float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );',
  `if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) return pow( saturate( 1.0 - lightDistance / cutoffDistance ), decayExponent );
	float distanceFalloff = 1.0;`);

/* difuso e especular independentes, sem compensação de energia */
patch('lights_physical_pars_fragment', 'irradiance * specularBRDF * material.multiScatteringCompensation;', 'irradiance * specularBRDF;');
patch('lights_physical_pars_fragment', 'irradiance * diffuseBRDF * ( 1.0 - F );', 'irradiance * diffuseBRDF;');
patch('lights_physical_pars_fragment',
  'vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );',
  'vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );');

/* sombras: filtro do antigo PCFSoftShadowMap, aplicado sobre o BasicShadowMap */
patch('shadowmap_pars_fragment', '#ifdef USE_SHADOWMAP', `#ifdef USE_SHADOWMAP

	float r128Compare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, texture2D( depths, uv ).r );
	}

	float r128SoftShadow( sampler2D map, vec2 mapSize, vec3 coord ) {
		vec2 t = vec2( 1.0 ) / mapSize;
		vec2 f = fract( coord.xy * mapSize + 0.5 );
		vec2 uv = coord.xy - f * t;
		float z = coord.z;
		#define S( x, y ) r128Compare( map, uv + vec2( x, y ) * t, z )
		float sum =
			S( 0.0, 0.0 ) + S( 1.0, 0.0 ) + S( 0.0, 1.0 ) + S( 1.0, 1.0 ) +
			mix( S( -1.0, 0.0 ), S( 2.0, 0.0 ), f.x ) +
			mix( S( -1.0, 1.0 ), S( 2.0, 1.0 ), f.x ) +
			mix( S( 0.0, -1.0 ), S( 0.0, 2.0 ), f.y ) +
			mix( S( 1.0, -1.0 ), S( 1.0, 2.0 ), f.y ) +
			mix( mix( S( -1.0, -1.0 ), S( 2.0, -1.0 ), f.x ), mix( S( -1.0, 2.0 ), S( 2.0, 2.0 ), f.x ), f.y );
		#undef S
		return sum / 9.0;
	}

	// distância radial normalizada gravada no texel do cubo, como o r128 guardava
	float r128CubeDistance( samplerCube map, vec3 v, float size, float near, float far ) {
		vec3 a = abs( v );
		float m = max( a.x, max( a.y, a.z ) );
		vec3 d = v / m;
		vec3 snapped = ( floor( ( d * ( 1.0 - 1.0 / size ) * 0.5 + 0.5 ) * size ) + 0.5 ) / size * 2.0 - 1.0;
		d = mix( snapped, sign( d ), step( vec3( m ), a ) );
		float z = near * far / ( far - textureCube( map, d ).r * ( far - near ) );
		return ( z * length( d ) - near ) / ( far - near );
	}

	float r128PointShadow( samplerCube map, float size, float bias, float radius, vec3 v, float near, float far ) {
		float dp = ( length( v ) - near ) / ( far - near ) + bias;
		vec3 n = normalize( v );
		vec2 o = vec2( -1.0, 1.0 ) * radius / ( size * 2.0 );
		#define S( off ) step( dp, r128CubeDistance( map, n + off, size, near, far ) )
		float sum = S( o.xyy ) + S( o.yyy ) + S( o.xyx ) + S( o.yyx ) + S( vec3( 0.0 ) ) + S( o.xxy ) + S( o.yxy ) + S( o.xxx ) + S( o.yxx );
		#undef S
		return sum / 9.0;
	}
`);
patch('shadowmap_pars_fragment', 'shadow = step( shadowCoord.z, depth );', 'shadow = r128SoftShadow( shadowMap, shadowMapSize, shadowCoord.xyz );');
patch('shadowmap_pars_fragment', 'shadow = step( dp, depth );',
  'shadow = r128PointShadow( shadowMap, shadowMapSize.x, shadowBias, shadowRadius, lightToPosition, shadowCameraNear, shadowCameraFar );');
