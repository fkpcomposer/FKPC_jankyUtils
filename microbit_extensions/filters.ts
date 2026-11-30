// This extension is part of FKPC_jankyUtils: https://github.com/fkpcomposer/FKPC_jankyUtils

enum EnumPresets {
    //% block="spread"
    Spread,
    //% block="invert"
    Invert,
    //% block="threshold"
    Threshold,
    //% block="skew horizontally"
    SkewHorizontal,
    //% block="skew vertically"
    SkewVertical,
    //% block="noise"
    Noise
}

//% color="#69731c" icon="\uf042"
namespace Filters {
    let stored_img = [0]
    let coord = 0
    let intensity = 0

    /**
    * @param funcVFX What effect will be applied to the screen?
    * @param funcIntensity Goes from 0 to 255. Changes the intensity of effects.
    */
    //% funcIntensity.min=0 funcIntensity.max=255
    //% block="Apply $funcVFX with intensity $funcIntensity"
    export function apply(funcVFX: EnumPresets, funcIntensity: number) {
        convert_to_array()
        if (funcVFX == EnumPresets.Spread) {
            erase_screen()
            intensity = funcIntensity / 255
            for (let index = 0; index <= 24; index++) {
                led.plotBrightness(index % 5, Math.floor(index / 5), stored_img[index] + led.pointBrightness(index % 5, Math.floor(index / 5)))
                coord = -1 + index % 5
                led.plotBrightness(coord, Math.floor(index / 5), stored_img[index] * intensity + led.pointBrightness(coord, Math.floor(index / 5)))
                coord = 1 + index % 5
                led.plotBrightness(coord, Math.floor(index / 5), stored_img[index] * intensity + led.pointBrightness(coord, Math.floor(index / 5)))
                coord = -1 + Math.floor(index / 5)
                led.plotBrightness(index % 5, coord, stored_img[index] * intensity + led.pointBrightness(index % 5, coord))
                coord = 1 + Math.floor(index / 5)
                led.plotBrightness(index % 5, coord, stored_img[index] * intensity + led.pointBrightness(index % 5, coord))
            }
        } else if (funcVFX == EnumPresets.Invert) {
            intensity = 1 + ((funcIntensity / 255) * -2)
            for (let index = 0; index <= 24; index++) {
                let thisLEDbright = led.pointBrightness(index % 5, Math.floor(index / 5)) - (255 / 2)
                thisLEDbright = (thisLEDbright * intensity) + (255 / 2)
                led.plotBrightness(index % 5, Math.floor(index / 5), thisLEDbright)
            }
        } else if (funcVFX == EnumPresets.Threshold) {
            intensity = funcIntensity
            for (let index = 0; index <= 24; index++) {
                if (intensity <= led.pointBrightness(index % 5, Math.floor(index / 5))) {
                    led.plot(index % 5, Math.floor(index / 5))
                } else {
                    led.unplot(index % 5, Math.floor(index / 5))
                }
            }
        } else if (funcVFX == EnumPresets.SkewHorizontal) {
            intensity = funcIntensity / 255
            erase_screen()
            for (let index = 0; index <= 24; index++) {
                led.plotBrightness(
                    (index % 5) + ((Math.floor(index / 5) - 2) * intensity),
                    Math.floor(index / 5), stored_img[index])
            }
        } else if (funcVFX == EnumPresets.SkewVertical) {
            intensity = funcIntensity / 255
            erase_screen()
            for (let index = 0; index <= 24; index++) {
                led.plotBrightness(
                    (index % 5),
                    Math.floor(index / 5) + (((index % 5) - 2) * intensity),
                    stored_img[index]
                )
            }
        } else if (funcVFX == EnumPresets.Noise) {
            intensity = funcIntensity * 2
            for (let index = 0; index <= 24; index++) {
                led.plotBrightness(index % 5, Math.floor(index / 5), led.pointBrightness(index % 5, Math.floor(index / 5)) + ((Math.random() - 0.5) * intensity))
            }
        }
    }

    //% block="Restore image after last effect"
    export function restore(){
        for (let index = 0; index <= 24; index++) {
            led.plotBrightness(index % 5, Math.floor(index / 5), stored_img[index])
        }
    }

    function convert_to_array() {
        stored_img = []
        for (let index = 0; index <= 24; index++) {
            stored_img.push(led.pointBrightness(index % 5, Math.floor(index / 5)))
        }
    }

    function erase_screen(){
        images.createImage(`
        . . . . .
        . . . . .
        . . . . .
        . . . . .
        . . . . .
        `).showImage(0, 0)
    }
}
