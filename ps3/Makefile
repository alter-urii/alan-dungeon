TARGET := hello
OFILES := main.o

all: $(TARGET).self

include $(PSL1GHT)/ppu_rules

LD := ppu-gcc
CFLAGS += -I$(PSL1GHT)/ppu/include -I$(PORTLIBS)/include
LDFLAGS += -L$(PSL1GHT)/ppu/lib -L$(PORTLIBS)/lib
LIBS := -ltiny3d -lrsx -lgcm_sys -lsysutil -lrt -lm -llv2