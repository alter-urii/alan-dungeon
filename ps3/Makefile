TARGET := hello
OFILES := main.o title_bg_dds.o

all: $(TARGET).self

include $(PSL1GHT)/ppu_rules

LD := ppu-gcc
CFLAGS += -I$(PSL1GHT)/ppu/include -I$(PORTLIBS)/include
LDFLAGS += -L$(PSL1GHT)/ppu/lib -L$(PORTLIBS)/lib
LIBS := -ltiny3d -lrsx -lgcm_sys -lsysutil -lrt -lm -llv2

title_bg_dds.o: title_bg_dds.s title_bg.dds
	ppu-as title_bg_dds.s -o title_bg_dds.o