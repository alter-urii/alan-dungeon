#include <stdio.h>
#include <stdlib.h>
#include <ppu-lv2.h>
#include <lv2/process.h>

SYS_PROCESS_PARAM(1001, 0x10000)

int main(int argc, char **argv)
{
    printf("========================================\n");
    printf("Hello from PS3 homebrew!\n");
    printf("Si ves esto en el log de RPCS3, el toolchain funciona.\n");
    printf("========================================\n");
    return 0;
}