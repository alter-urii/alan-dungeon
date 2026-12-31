#include <stdio.h>
#include <tiny3d.h>
#include <sysutil/sysutil.h>

int main(int argc, char **argv)
{
    printf("starting tiny3d\n");
    tiny3d_Init(1024 * 1024);

    while (1) {
        sysUtilCheckCallback();

        tiny3d_Clear(0x00000000, TINY3D_CLEAR_ALL);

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