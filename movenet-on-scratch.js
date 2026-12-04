// https://fkpcmusic.carrd.co
// This extension is a WIP!

(function(Scratch){
	"use strict";
	
	if (!Scratch.extensions.unsandboxed){throw new Error("Sorry! MoveNet only works when unsandboxed. Trust me, the extension won't do anything harmful to ya... or maybe it will???? Trust me if you feel like it! ^^")};
	
	let FKPCmovenetMinimumConfidence = 0.3;
	
	let webcamElement = undefined;
	async function webcamStuff(){
		webcamElement = document.createElement("video");
		webcamElement.width = 480;
		webcamElement.height = 360;
		webcamElement.srcObject = await navigator.mediaDevices.getUserMedia({video:true,audio:false});
		webcamElement.autoplay = true;
		webcamElement.playsInline = true;
	}
	webcamStuff()
	
	let movenet = undefined;
	let movenetCycle = false;
	async function loadMoveNet(){
		const modelMovenet = "https://tfhub.dev/google/tfjs-model/movenet/singlepose/lightning/4";
		movenet = await tf.loadGraphModel(modelMovenet, {fromTFHub: true});
	}
	
	let tfReady = new Promise((resolve) => {
		let scriptToAppend = document.createElement("script");
		scriptToAppend.src = "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.11.0/dist/tf.min.js";
		scriptToAppend.onload = async () => {
			await loadMoveNet();
			resolve(window.tf);
		};
		document.head.appendChild(scriptToAppend);
});
	let arrayOutput = undefined;
	async function runModel(inputImg){
		if (!inputImg || !movenet) return;
		
		// Get image and pad it
		const imageTensor = tf.browser.fromPixels(inputImg);
		const resizedTensor = tf.image.resizeBilinear(imageTensor, [192, 192], true).toInt();
    
		const tensorOutput = movenet.predict(tf.expandDims(resizedTensor));
		arrayOutput = await tensorOutput.array();
		console.log(arrayOutput)
	
		imageTensor.dispose();
		resizedTensor.dispose();
		tensorOutput.dispose();
	}
	
	const menuIconURI = "data:image/png;base64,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";
	
	class FKPC_MoveNet{
		getInfo(){
			return{
				id:"FKPCMoveNet",
				name:"MoveNet",
				menuIconURI: menuIconURI,
				docsURI: "https://github.com/fkpcomposer/FKPC_jankyUtils/wiki/MoveNet-on-Scratch",
				color1: "#ff9010",
				color2: "#ff7b00",
				color3: "#ff6300",
				blocks:[
					{
						opcode:"movenet_takePic",
						blockType:Scratch.BlockType.COMMAND,
						text:"get output from webcam",
					},
					{
						opcode:"movenetLimb_pos",
						blockType:Scratch.BlockType.REPORTER,
						text:"get [menuA] of [menuB]",
						arguments:{
							menuA:{
								type:Scratch.ArgumentType.STRING,
								menu:"dropdown_limbData"
							},
							menuB:{
								type:Scratch.ArgumentType.STRING,
								menu:"dropdown_limbList"
							}
						}
					},
					{
						opcode:"movenetLimb_rawPos",
						blockType:Scratch.BlockType.REPORTER,
						text:"get raw [menuA] of [menuB]",
						arguments:{
							menuA:{
								type:Scratch.ArgumentType.STRING,
								menu:"dropdown_limbData"
							},
							menuB:{
								type:Scratch.ArgumentType.STRING,
								menu:"dropdown_limbList"
							}
						}
					},
					{
						opcode:"minimumConfidence",
						blockType:Scratch.BlockType.COMMAND,
						text:"set minimum confidence to [numA]",
						arguments:{
							numA:{
								type:Scratch.ArgumentType.NUMBER,
								defaultValue:0.3,
							}
						}
					}
				],
				menus:{
					dropdown_limbData:{
						acceptReporters: true,
						items: [
							{
								text: "x",
								value: "1",
							},
							{
								text: "y",
								value: "0",
							},
							{
								text: "confidence",
								value: "2",
							}
						]
					},
					dropdown_limbList:{
						acceptReporters: true,
						items: [
							{
								text: "nose",
								value: "0"
							},
							{
								text: "left eye",
								value: "1",
							},
							{
								text: "right eye",
								value: "2"
							},
							{
								text: "left ear",
								value: "3"
							},
							{
								text: "right ear",
								value: "4"
							},
							{
								text: "left shoulder",
								value: "5"
							},
							{
								text: "right shoulder",
								value: "6"
							},
							{
								text: "left elbow",
								value: "7"
							},
							{
								text: "right elbow",
								value: "8"
							},
							{
								text: "left wrist",
								value: "9"
							},
							{
								text: "right wrist",
								value: "10"
							},
							{
								text: "left hip",
								value: "11"
							},
							{
								text: "right hip",
								value: "12"
							},
							{
								text: "left knee",
								value: "13"
							},
							{
								text: "right knee",
								value: "14"
							},
							{
								text: "left ankle",
								value: "15"
							},
							{
								text: "right ankle",
								value: "16"
							},
						]
					}
				}
			};
		}
		
		movenetLimb_pos(args){
			if (arrayOutput == undefined){
				return;
			}
			
			let confidenceHere = arrayOutput[0][0][args.menuB][2];
			
			if (args.menuA == "2"){return confidenceHere}
			if (confidenceHere < FKPCmovenetMinimumConfidence){return "Confidence lower than minimum";}
			if (args.menuA == "1"){
				return ((arrayOutput[0][0][args.menuB][1] - 0.5) * -480);
			} else {
				return (((0 - arrayOutput[0][0][args.menuB][0]) + 0.5) * 360);
			}
		}
		
		movenetLimb_rawPos(args){
			if (arrayOutput == undefined){
				return;
			}
			
			let confidenceHere = arrayOutput[0][0][args.menuB][2];
			
			if (args.menuA == "2"){return confidenceHere}
			if (confidenceHere < FKPCmovenetMinimumConfidence){return "Confidence lower than minimum";}
			if (args.menuA == "1"){
				return 1 - arrayOutput[0][0][args.menuB][1];
			} else {
				return 1 - arrayOutput[0][0][args.menuB][0];
			}
		}
		
		async movenet_takePic(){
			runModel(webcamElement);
		}
		
		minimumConfidence(args){
			FKPCmovenetMinimumConfidence = args.numA
		}
	}
	
	Scratch.extensions.register(new FKPC_MoveNet());
})(Scratch);
