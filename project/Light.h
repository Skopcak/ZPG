#pragma once

#include <glm/vec3.hpp>

class ShaderProgram;

// The numbers are the same as POINT_LIGHT, DIRECTIONAL_LIGHT and SPOT_LIGHT in night.frag.
enum class LightType
{
    Point = 0,
    Directional = 1,
    Spot = 2
};

// One light in the scene. Angles are in degrees and only matter for a spot light.
struct Light
{
    LightType type = LightType::Point;
    glm::vec3 position{0.0f};
    glm::vec3 direction{0.0f, -1.0f, 0.0f};
    glm::vec3 color{1.0f};
    float constant = 1.0f;
    float linear = 0.0f;
    float quadratic = 0.0f;
    float innerAngle = 12.0f;
    float outerAngle = 17.0f;

    // Sends only the position, for the older shaders that have just lightPosition.
    void applyPosition(const ShaderProgram& program) const;

    // Sends position, color and fading to imported.frag.
    void apply(const ShaderProgram& program) const;

    // Sends the whole light to night.frag as lights[index].
    void applyAt(const ShaderProgram& program, int index) const;
};
