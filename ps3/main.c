#include <stdio.h>
#include <string.h>
#include <tiny3d.h>
#include <sysutil/sysutil.h>

extern const unsigned char _binary_title_bg_dds_start[];

static unsigned int read_le32(const unsigned char *p)
{
    return (unsigned int)p[0]
         | ((unsigned int)p[1] << 8)
         | ((unsigned int)p[2] << 16)
         | ((unsigned int)p[3] << 24);
}

int main(int argc, char **argv)
{
    const unsigned char *dds = _binary_title_bg_dds_start;

    printf("dds magic: %c%c%c%c\n", dds[0], dds[1], dds[2], dds[3]);
    unsigned int height = read_le32(dds + 12);
    unsigned int width  = read_le32(dds + 16);
    printf("dds width=%u height=%u fourcc=%c%c%c%c\n",
           width, height, dds[84], dds[85], dds[86], dds[87]);

    unsigned int blocks_x = (width + 3) / 4;
    unsigned int blocks_y = (height + 3) / 4;
    unsigned int tex_size = blocks_x * blocks_y * 16;
    printf("tex_size=%u\n", tex_size);

    tiny3d_Init(1024 * 1024);

    void *tex_ptr = tiny3d_AllocTexture(tex_size);
    if (!tex_ptr) {
        printf("tiny3d_AllocTexture failed\n");
        return 1;
    }
    memcpy(tex_ptr, dds + 128, tex_size);

    unsigned int tex_off = tiny3d_TextureOffset(tex_ptr);
    printf("tex_off=0x%x\n", tex_off);

    while (1) {
        sysUtilCheckCallback();

        tiny3d_Clear(0x00000000, TINY3D_CLEAR_ALL);

        /* 0x88 = DXT5 (CELL_GCM_TEXTURE_COMPRESSED_DXT45) */
        tiny3d_SetTexture(0, tex_off, width, height, width * 4,
                          (text_format)0x88, TEXTURE_LINEAR);

        tiny3d_SetPolygon(TINY3D_QUADS);
        tiny3d_VertexPos(0, 0, 0);
        tiny3d_VertexColor(0xFFFFFFFF);
        tiny3d_VertexTexture(0.0f, 0.0f);

        tiny3d_VertexPos(848, 0, 0);
        tiny3d_VertexColor(0xFFFFFFFF);
        tiny3d_VertexTexture(1.0f, 0.0f);

        tiny3d_VertexPos(848, 512, 0);
        tiny3d_VertexColor(0xFFFFFFFF);
        tiny3d_VertexTexture(1.0f, 1.0f);

        tiny3d_VertexPos(0, 512, 0);
        tiny3d_VertexColor(0xFFFFFFFF);
        tiny3d_VertexTexture(0.0f, 1.0f);
        tiny3d_End();

        tiny3d_Flip();
    }

    return 0;
}