#!/usr/bin/env python3
import inspect
from unsloth import FastLanguageModel

print("from_pretrained", inspect.signature(FastLanguageModel.from_pretrained))
print("get_peft_model", inspect.signature(FastLanguageModel.get_peft_model))
try:
    from trl import SFTConfig, SFTTrainer

    print("SFTConfig", inspect.signature(SFTConfig.__init__))
except Exception as exc:  # noqa: BLE001
    print("SFTConfig probe failed", exc)
