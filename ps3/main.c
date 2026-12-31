#include <stdio.h>
#include <tiny3d.h>

int main(int argc, char **argv)
{
    printf("before tiny3d_Init\n");
    if (tiny3d_Init(1024 * 1024) < 0) {
        printf("Error: tiny3d_Init failed\n");
        return 1;
    }
    printf("after tiny3d_Init\n");

    while (1) {
        tiny3d_Clear(0xff000000, TINY3D_CLEAR_ALL);

        tiny3d_SetPolygon(TINY3D_QUADS);
        tiny3d_VertexPos(200, 150, 0);
        tiny3d_VertexColor(0xFF0000FF);
        tiny3d_VertexPos(600, 150, 0);
        tiny3d_VertexColor(0xFF0000FF);
        tiny3d_VertexPos(600, 400, 0);
        tiny3d_VertexColor(0xFF0000FF);
        tiny3d_VertexPos(200, 400, 0);
        tiny3d_VertexColor(0xFF0000FF);
        tiny3d_End();

        tiny3d_Flip();
    }

    return 0;
}