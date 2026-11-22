#version 410 core
#define MAX_LIGHTS 16

#define POINT_LIGHT 0
#define DIRECTIONAL_LIGHT 1
#define SPOT_LIGHT 2

in vec4 worldPosition;
in vec3 worldNormal;
in vec3 vertexColor;

out vec4 out_Color;

// One light. The cut offs are cosines of the cone angles.
struct Light
{
    vec3 position;
    vec3 direction;
    vec3 color;
    float constant;
    float linear;
    float quadratic;
    int type;
    float innerCutOff;
    float outerCutOff;
};

// All lights. C++ sends every field by name, for example lights[0].position.
uniform Light lights[MAX_LIGHTS];

uniform int numberOfLights;
uniform int spotEdgeMode;

uniform vec3 cameraPosition;

uniform vec3 materialColor;
uniform float useVertexColor;
uniform float shininess;
uniform float specularStrength;

// How much of the spot light reaches this point. 1 in the middle of the cone, 0 outside.
float spotIntensity(Light light, vec3 lightDirection){
    float theta = dot(normalize(light.direction), -lightDirection);

    if (spotEdgeMode == 0){
        return theta > light.outerCutOff ? 1.0 : 0.0;
    }
    if (spotEdgeMode == 1){
        return clamp((theta - light.outerCutOff) / (light.innerCutOff - light.outerCutOff), 0.0, 1.0);
    }
    return smoothstep(light.outerCutOff, light.innerCutOff, theta);
}

// Far away things fade into black, so the forest seems to go on forever.
vec3 applyFog(vec3 color){
    float distanceToCamera = length(cameraPosition - worldPosition.xyz);
    float fog = 1.0 - exp(-0.09 * distanceToCamera);
    return mix(color, vec3(0.0), fog);
}

// Phong for every light, the results are added together. Ambient is added only once.
void main(){
    vec3 surfaceColor = materialColor;

    if (useVertexColor > 0.5){
        surfaceColor = vertexColor;
    }

    vec3 normal = normalize(worldNormal);
    vec3 viewDirection = normalize(cameraPosition - worldPosition.xyz);

    vec3 result = 0.03 * surfaceColor;

    for (int i = 0; i < numberOfLights; i++){
        vec3 lightDirection;
        float falloff = 1.0;

        if (lights[i].type == DIRECTIONAL_LIGHT){
            lightDirection = normalize(-lights[i].direction);
        }
        else{
            vec3 toLight = lights[i].position - worldPosition.xyz;
            float d = length(toLight);
            lightDirection = toLight / max(d, 0.0001);

            falloff = 1.0 / (lights[i].constant
                           + lights[i].linear * d
                           + lights[i].quadratic * d * d);

            if (lights[i].type == SPOT_LIGHT){
                falloff *= spotIntensity(lights[i], lightDirection);
            }
        }

        float diffuseFactor = max(dot(normal, lightDirection), 0.0);

        float specularFactor = 0.0;
        if (diffuseFactor > 0.0){
            vec3 reflectionDirection = reflect(-lightDirection, normal);
            specularFactor = pow(max(dot(viewDirection, reflectionDirection), 0.0), shininess);
        }

        vec3 diffuse = diffuseFactor * surfaceColor;
        vec3 specular = specularStrength * specularFactor * vec3(1.0);

        result += falloff * lights[i].color * (diffuse + specular);
    }

    out_Color = vec4(applyFog(result), 1.0);
}
