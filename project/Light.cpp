#include "Light.h"
#include "ShaderProgram.h"

#include <glm/trigonometric.hpp>
#include <string>

void Light::applyPosition(const ShaderProgram& program) const{
    program.setUniform("lightPosition", position.x, position.y, position.z);
}

void Light::apply(const ShaderProgram& program) const{
    applyPosition(program);
    program.setUniform("lightColor", color.x, color.y, color.z);
    program.setUniform("attenuationFactors", constant, linear, quadratic);
}

void Light::applyAt(const ShaderProgram& program, int index) const{
    const std::string prefix = "lights[" + std::to_string(index) + "].";

    // Builds the full uniform name, for example lights[2].color.
    auto name = [&prefix](const char* field) {
        return prefix + field;
    };

    program.setUniform(name("position").c_str(), position.x, position.y, position.z);
    program.setUniform(name("direction").c_str(), direction.x, direction.y, direction.z);
    program.setUniform(name("color").c_str(), color.x, color.y, color.z);
    program.setUniform(name("constant").c_str(), constant);
    program.setUniform(name("linear").c_str(), linear);
    program.setUniform(name("quadratic").c_str(), quadratic);
    program.setUniform(name("type").c_str(), static_cast<int>(type));
    program.setUniform(name("innerCutOff").c_str(), glm::cos(glm::radians(innerAngle)));
    program.setUniform(name("outerCutOff").c_str(), glm::cos(glm::radians(outerAngle)));
}
