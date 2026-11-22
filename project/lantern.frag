#version 410 core

in vec3 vertexColor;
out vec4 FragColor;

// The lantern shines by itself, so it is not lit by other lights, it is always warm orange.
void main()
{
    FragColor = vec4(1.0, 0.55, 0.15, 1.0);
}
