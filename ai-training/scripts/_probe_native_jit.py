#!/usr/bin/env python3
import os

os.environ["TORCH_DISABLE_NATIVE_JIT"] = "1"
import torch

a = torch.randn(2, 8, 1, device="cuda")
b = torch.randn(2, 1, 16, device="cuda")
print("bmm_ok", torch.bmm(a, b).shape)
