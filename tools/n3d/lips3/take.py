import asyncio, json, base64, sys, time, websockets
AID="agent_9201ma6vqpmcfv2vz107b8h4hs1d"
TEXT=("Hi! I'm Nova, your dance teacher! Today we play Freeze together. "
      "Peppy puppies bop, flip and freeze. Maybe five, maybe more, so move your feet and wave your arms!")
async def main():
    url=f"wss://api.elevenlabs.io/v1/convai/conversation?agent_id={AID}"
    chunks=[]; meta=None
    async with websockets.connect(url, max_size=None) as ws:
        await ws.send(json.dumps({"type":"conversation_initiation_client_data",
          "conversation_config_override":{"agent":{"first_message":TEXT,
             "prompt":{"prompt":"You only say your first message. After it, stay completely silent."}}}}))
        last=time.time(); start=time.time()
        while time.time()-start<45:
            try: m=json.loads(await asyncio.wait_for(ws.recv(), timeout=4))
            except asyncio.TimeoutError:
                if chunks and time.time()-last>3: break
                continue
            t=m.get("type")
            if t=="conversation_initiation_metadata": meta=m.get("conversation_initiation_metadata_event")
            elif t=="audio":
                ev=m.get("audio_event",{}); chunks.append({"b64":ev.get("audio_base_64"),"al":ev.get("alignment") or ev.get("normalized_alignment")}); last=time.time()
            elif t=="ping":
                await ws.send(json.dumps({"type":"pong","event_id":m["ping_event"]["event_id"]}))
            elif t=="agent_response": print("AGENT:", m["agent_response_event"]["agent_response"][:200])
    json.dump({"meta":meta,"chunks":chunks}, open("take.json","w"))
    print("chunks",len(chunks), "fmt", (meta or {}).get("agent_output_audio_format"))
asyncio.run(main())
